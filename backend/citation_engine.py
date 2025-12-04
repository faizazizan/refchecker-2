import fitz  # pymupdf
import re
from typing import List, Dict, Tuple, Set
from nlp_filter import NLPFilter

class CitationEngine:
    def __init__(self):
        # Initialize NLP filter
        self.nlp_filter = NLPFilter()
        
        # Strict Regex: Only extract text inside parentheses
        self.citation_pattern = re.compile(r'\(([^()]+)\)')
        
        # Regex for references section headers
        self.ref_section_pattern = re.compile(
            r'^\s*(References|Bibliography|Daftar Pustaka|Works Cited)\s*$',
            re.IGNORECASE | re.MULTILINE
        )
    
    def extract_text_from_pdf(self, file_bytes: bytes) -> List[Dict]:
        """Extracts text from PDF bytes."""
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages_content = []
        for page_num, page in enumerate(doc):
            text = page.get_text()
            pages_content.append({"page": page_num + 1, "text": text})
        return pages_content
    
    def find_references_section(self, full_text: str) -> Tuple[str, str]:
        """Splits text into main content and references section."""
        matches = list(self.ref_section_pattern.finditer(full_text))
        if not matches:
            return full_text, ""
        
        last_match = matches[-1]
        start_idx = last_match.start()
        
        main_text = full_text[:start_idx]
        references_text = full_text[start_idx:]
        return main_text, references_text
    
    def normalize_author(self, author_str: str) -> str:
        """
        Normalize author name for grouping.
        Extracts the main surname/identifier.
        """
        # Remove 'et al.', 'and', '&'
        s = re.sub(r'\bet\s+al\.?', '', author_str, flags=re.IGNORECASE)
        s = re.sub(r'\band\b|&', ' ', s, flags=re.IGNORECASE)
        
        # Split by comma and take first part
        parts = s.split(',')
        if parts:
            main = parts[0].strip()
            # Extract last word (surname)
            words = main.split()
            if words:
                surname = words[-1]
                # Clean and lowercase
                clean = re.sub(r'[^a-zA-Z]', '', surname)
                return clean.lower()
        
        return ""
    
    def is_valid_citation(self, text: str) -> bool:
        """
        Strict validation pipeline with enhanced rejection rules:
        1. Must be in parentheses (already extracted)
        2. Must NOT be numbers only (15, 1:1, 1.1)
        3. Must NOT contain URLs/DOIs
        4. Must NOT be title-style (journal/conference names)
        5. Must contain comma OR 'et al.'
        6. Must NOT contain month names
        7. Must NOT be stopwords only
        8. Must NOT be common dictionary words only
        9. Must contain a valid year (1900-2039)
        10. Must have author-like pattern (capitalized surname)
        """
        text_lower = text.lower()
        
        # Step 2: Reject numbers only
        if self.nlp_filter.is_numbers_only(text):
            return False
        
        # Step 3: Reject URLs/DOIs
        if self.nlp_filter.contains_url_or_doi(text):
            return False
        
        # Step 4: Reject title-style text
        if self.nlp_filter.is_title_style(text):
            return False
        
        # Step 5: Must have comma OR 'et al.'
        if ',' not in text_lower and 'et al' not in text_lower:
            return False
        
        # Step 6: No month names
        if self.nlp_filter.contains_month(text):
            return False
        
        # Step 7: Not stopwords only
        if self.nlp_filter.is_stopword_only(text):
            return False
        
        # Step 8: Not common words only
        if self.nlp_filter.is_common_word_only(text):
            return False
        
        # Step 9: Must have year
        if not self.nlp_filter.has_year(text):
            return False
        
        # Step 10: Must have author pattern
        if not self.nlp_filter.has_author_pattern(text):
            return False
        
        return True
    
    def extract_citations(self, pages: List[Dict]) -> List[Dict]:
        """Extract valid citations from main text."""
        full_text = ""
        page_offsets = []
        current_idx = 0
        
        for p in pages:
            text = p["text"]
            length = len(text)
            page_offsets.append((current_idx, current_idx + length, p["page"]))
            full_text += text
            current_idx += length
        
        main_text, _ = self.find_references_section(full_text)
        
        found_citations = []
        
        for match in self.citation_pattern.finditer(main_text):
            citation_text = match.group(1)
            start_pos = match.start()
            
            # Validate using strict pipeline
            if not self.is_valid_citation(citation_text):
                continue
            
            # Extract year
            year = self.nlp_filter.extract_year(citation_text)
            
            # Extract author (text before year or comma)
            author_part = citation_text
            if year:
                author_part = citation_text.split(year)[0]
            
            # Find page number
            page_num = 0
            for start, end, p_num in page_offsets:
                if start <= start_pos < end:
                    page_num = p_num
                    break
            
            found_citations.append({
                "raw_text": citation_text.strip(),
                "author_part": author_part.strip(),
                "year": year,
                "page": page_num,
                "full_match": match.group(0)
            })
        
        return found_citations
    
    def parse_references(self, reference_text: str, ref_start_page: int = 0) -> List[Dict]:
        """Parse references section with page tracking."""
        references = []
        lines = reference_text.split('\n')
        
        # Track approximate page for each reference
        # Assuming ~50 lines per page (rough estimate)
        lines_per_page = 50
        
        for idx, line in enumerate(lines):
            # Skip if contains month
            if self.nlp_filter.contains_month(line):
                continue
            
            # Look for year
            year_match = re.search(r'\b(19\d{2}|20[0-3]\d)\b', line)
            if year_match:
                year = year_match.group(1)
                # Text before year is likely authors
                pre_year = line[:year_match.start()]
                
                if len(pre_year) > 3:
                    # Calculate approximate page number
                    page_offset = idx // lines_per_page
                    ref_page = ref_start_page + page_offset
                    
                    references.append({
                        "raw_authors": pre_year.strip(),
                        "year": year,
                        "full_line": line.strip(),
                        "page": ref_page  # Add page number
                    })
        
        return references
    
    def analyze(self, file_bytes: bytes) -> Dict:
        """Main analysis pipeline."""
        pages = self.extract_text_from_pdf(file_bytes)
        
        # Extract citations and references
        citations = self.extract_citations(pages)
        
        full_text = "".join([p["text"] for p in pages])
        main_text, ref_text = self.find_references_section(full_text)
        
        # Calculate reference section start page
        ref_start_page = 1
        char_count = 0
        for p in pages:
            if char_count >= len(main_text):
                ref_start_page = p["page"]
                break
            char_count += len(p["text"])
        
        references = self.parse_references(ref_text, ref_start_page)
        
        # Build author groups for multi-author matching
        # Group: normalized_author -> set of years in references
        ref_author_groups = {}
        for r in references:
            normalized = self.normalize_author(r['raw_authors'])
            if normalized:
                if normalized not in ref_author_groups:
                    ref_author_groups[normalized] = {
                        'years': set(),
                        'raw_names': set()
                    }
                ref_author_groups[normalized]['years'].add(r['year'])
                ref_author_groups[normalized]['raw_names'].add(r['raw_authors'])
        
        # Process citations with multi-author grouping
        processed_citations = {}
        cited_authors = set()  # Track which normalized authors were cited
        
        for c in citations:
            normalized_author = self.normalize_author(c['author_part'])
            
            # Create display key
            display_key = f"{c['author_part']} ({c['year']})"
            
            if display_key not in processed_citations:
                processed_citations[display_key] = {
                    "author": c['author_part'],
                    "year": c['year'],
                    "pages": set(),
                    "is_missing": False,
                    "normalized_author": normalized_author
                }
            
            processed_citations[display_key]["pages"].add(c['page'])
            
            # Check if this author exists in references (any year)
            if normalized_author in ref_author_groups:
                # Author found in references
                cited_authors.add(normalized_author)
            else:
                # Not found - mark as missing
                processed_citations[display_key]["is_missing"] = True
        
        # Build output lists
        valid_citations = []
        missing_citations = []
        single_appearance = []
        
        for key, data in processed_citations.items():
            # Apply frequency filter: ignore if > 2 occurrences
            if len(data["pages"]) > 2:
                continue
            
            entry = {
                "author": data["author"],
                "year": data["year"],
                "pages": sorted(list(data["pages"]))
            }
            
            if data["is_missing"]:
                missing_citations.append(entry)
            else:
                valid_citations.append(entry)
            
            if len(data["pages"]) == 1:
                single_appearance.append(entry)
        
        # Find uncited references
        refs_not_cited = []
        for r in references:
            normalized = self.normalize_author(r['raw_authors'])
            
            # If this author was never cited, add to uncited list
            if normalized not in cited_authors:
                refs_not_cited.append({
                    "author": r['raw_authors'],
                    "year": r['year'],
                    "pages": [r.get('page', ref_start_page)]  # Include reference page
                })
        
        # Dedupe uncited references
        unique_refs_not_cited = []
        seen_refs = set()
        for r in refs_not_cited:
            k = f"{r['author']}-{r['year']}"
            if k not in seen_refs:
                seen_refs.add(k)
                unique_refs_not_cited.append(r)
        
        return {
            "citations_found": valid_citations,
            "missing_from_references": missing_citations,
            "references_not_cited": unique_refs_not_cited,
            "single_appearance": single_appearance
        }
