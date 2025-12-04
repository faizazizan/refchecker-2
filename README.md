# Citation Checker

AI-powered academic citation validation tool with advanced NLP filtering.

## Features

- **PDF Analysis**: Upload academic PDFs for automatic citation checking
- **Missing References Detection**: Identifies citations in text not listed in references
- **Uncited References Detection**: Finds references listed but never cited in text
- **NLP Filtering**: 10-step validation pipeline to ensure accurate citation detection
- **Export Functionality**: Export results to CSV or copy to clipboard
- **Modern UI**: Clean, professional interface with collapsible sections

## Tech Stack

### Backend
- **Python 3.x**
- **FastAPI**: High-performance web framework
- **PyMuPDF (fitz)**: PDF text extraction
- **NLTK**: Natural language processing
- **Uvicorn**: ASGI server

### Frontend
- **Next.js 14**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS**: Utility-first styling
- **Lucide React**: Modern icon library

## Installation

### Backend Setup

```bash
cd backend
pip install -r requirements.txt
python -c "import nltk; nltk.download('words')"
python main.py
```

Backend runs on `http://localhost:8000`

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000`

## Usage

1. Open `http://localhost:3000` in your browser
2. Upload an academic PDF document
3. View analysis results:
   - **Missing References**: Citations in text but not in reference list
   - **Uncited References**: References listed but never cited
4. Export results using CSV or Copy buttons

## NLP Validation Pipeline

The citation checker uses a 10-step validation process:

1. Must be inside parentheses `()`
2. Cannot be numbers only
3. Cannot be URLs/DOIs
4. Cannot be journal titles
5. Must contain comma OR "et al."
6. Cannot be month names
7. Cannot be stopwords only
8. Cannot be dictionary words only
9. Must contain valid year (1900-2039)
10. Must match author pattern

## Project Structure

```
citation-checker/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── citation_engine.py   # Core citation detection logic
│   ├── nlp_filter.py        # NLP validation pipeline
│   └── requirements.txt     # Python dependencies
├── frontend/
│   ├── app/
│   │   ├── page.tsx         # Main page component
│   │   └── layout.tsx       # Root layout
│   ├── components/
│   │   ├── UploadCard.tsx   # File upload component
│   │   └── Sidebar.tsx      # Summary sidebar
│   └── package.json         # Node dependencies
└── README.md
```

## API Endpoints

### POST `/upload`
Upload PDF for citation analysis

**Request**: `multipart/form-data` with PDF file

**Response**:
```json
{
  "missing_from_references": [...],
  "references_not_cited": [...],
  "citations_found": [...],
  "single_appearance": [...]
}
```

## License

MIT

## Author

Created for academic citation validation and research integrity.
