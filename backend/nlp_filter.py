import nltk
from typing import Set
import re
import os

class NLPFilter:
    def __init__(self):
        # Download required NLTK data with better error handling
        try:
            # Set download directory
            nltk_data_dir = os.path.expanduser('~/nltk_data')
            if not os.path.exists(nltk_data_dir):
                os.makedirs(nltk_data_dir, exist_ok=True)
            
            # Try to load stopwords
            try:
                from nltk.corpus import stopwords
                self.stopwords = set(stopwords.words('english'))
            except LookupError:
                print("Downloading stopwords...")
                nltk.download('stopwords', quiet=True, raise_on_error=True)
                from nltk.corpus import stopwords
                self.stopwords = set(stopwords.words('english'))
            
            # Try to load words
            try:
                from nltk.corpus import words
                self.english_words = set(w.lower() for w in words.words())
            except LookupError:
                print("Downloading words corpus...")
                nltk.download('words', quiet=True, raise_on_error=True)
                from nltk.corpus import words
                self.english_words = set(w.lower() for w in words.words())
                
        except Exception as e:
            print(f"Warning: Could not initialize NLTK data: {e}")
            # Fallback to basic stopwords if NLTK fails
            self.stopwords = {
                'i', 'me', 'my', 'myself', 'we', 'our', 'ours', 'ourselves', 'you', 
                'your', 'yours', 'yourself', 'yourselves', 'he', 'him', 'his', 'himself',
                'she', 'her', 'hers', 'herself', 'it', 'its', 'itself', 'they', 'them',
                'their', 'theirs', 'themselves', 'what', 'which', 'who', 'whom', 'this',
                'that', 'these', 'those', 'am', 'is', 'are', 'was', 'were', 'be', 'been',
                'being', 'have', 'has', 'had', 'having', 'do', 'does', 'did', 'doing',
                'a', 'an', 'the', 'and', 'but', 'if', 'or', 'because', 'as', 'until',
                'while', 'of', 'at', 'by', 'for', 'with', 'about', 'against', 'between',
                'into', 'through', 'during', 'before', 'after', 'above', 'below', 'to',
                'from', 'up', 'down', 'in', 'out', 'on', 'off', 'over', 'under', 'again',
                'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
                'all', 'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such',
                'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very',
                'however', 'therefore', 'thus', 'hence', 'moreover', 'furthermore'
            }
            self.english_words = set()
        
        # Comprehensive month list
        self.months = {
            "january", "february", "march", "april", "may", "june",
            "july", "august", "september", "october", "november", "december",
            "jan", "feb", "mar", "apr", "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec"
        }
        
        # Common false positive words to block
        self.blocked_words = {
            "however", "therefore", "thus", "hence", "moreover", "furthermore",
            "between", "among", "within", "during", "because", "although",
            "students", "teachers", "participants", "respondents", "subjects",
            "figure", "table", "appendix", "section", "chapter",
            # New keyword blocks
            "conference", "proceedings", "international", "journal",
            "research", "management", "engineering", "science",
            "technology", "education", "applied", "vol", "issue"
        }
    
    def is_numbers_only(self, text: str) -> bool:
        """Check if text contains only numbers or number patterns."""
        # Remove spaces and check patterns
        clean = text.strip()
        
        # Pattern 1: Only digits (15, 2024)
        if re.match(r'^\d+$', clean):
            return True
        
        # Pattern 2: Number:Number (1:1, 10:15)
        if re.match(r'^\d+:\d+$', clean):
            return True
        
        # Pattern 3: Decimal numbers (1.1, 2.5)
        if re.match(r'^\d+(\.\d+)?$', clean):
            return True
        
        return False
    
    def contains_url_or_doi(self, text: str) -> bool:
        """Check if text contains URL or DOI patterns."""
        text_lower = text.lower()
        
        url_patterns = ['http', 'https', 'doi', 'www.', '.com', '.org', '.edu']
        return any(pattern in text_lower for pattern in url_patterns)
    
    def is_title_style(self, text: str) -> bool:
        """Check if text looks like a journal/conference title."""
        # Check for continuous uppercase words (4+ chars)
        if re.match(r'^[A-Z][A-Z ]{4,}', text):
            return True
        
        # Check for title keywords
        text_lower = text.lower()
        title_keywords = [
            'conference', 'journal', 'technology', 'proceedings', 'international'
        ]
        return any(keyword in text_lower for keyword in title_keywords)
    
    def has_author_pattern(self, text: str) -> bool:
        """Check if text contains a valid author surname pattern."""
        # Look for capitalized word pattern: [A-Z][a-z]{2,}
        # This matches: Smith, Ali, Johnson, etc.
        return bool(re.search(r'\b[A-Z][a-z]{2,}\b', text))
    
    def contains_month(self, text: str) -> bool:
        """Check if text contains any month name."""
        tokens = re.split(r'[^a-z]+', text.lower())
        return any(t in self.months for t in tokens if t)
    
    def is_stopword_only(self, text: str) -> bool:
        """Check if text contains only stopwords."""
        # Remove punctuation and split
        words = re.findall(r'\b[a-z]+\b', text.lower())
        if not words:
            return True
        
        # Check if all words are stopwords or blocked words
        return all(w in self.stopwords or w in self.blocked_words for w in words)
    
    def is_common_word_only(self, text: str) -> bool:
        """Check if text is just a common English word (not a name)."""
        # Extract the main word (before comma if exists)
        parts = text.split(',')
        if parts:
            main_part = parts[0].strip()
            # Clean to get just alphabetic characters
            clean = re.sub(r'[^a-z]', '', main_part.lower())
            
            # If it's a single common English word, reject it
            if clean and len(clean) > 2:
                # Check if it's in our blocked list or is a very common word
                if clean in self.blocked_words:
                    return True
                
                # Additional check: if it's a single word and it's in the dictionary
                # and it's lowercase in the original (not a proper noun), reject it
                if ' ' not in main_part.strip() and clean in self.english_words:
                    # Allow if it looks like a proper noun (capitalized)
                    if main_part.strip()[0].islower():
                        return True
        
        return False
    
    def has_year(self, text: str) -> bool:
        """Check if text contains a valid year (1900-2039)."""
        year_pattern = r'\b(19\d{2}|20[0-3]\d)\b'
        return bool(re.search(year_pattern, text))
    
    def extract_year(self, text: str) -> str:
        """Extract the year from text."""
        year_pattern = r'\b(19\d{2}|20[0-3]\d)\b'
        match = re.search(year_pattern, text)
        return match.group(1) if match else ""
