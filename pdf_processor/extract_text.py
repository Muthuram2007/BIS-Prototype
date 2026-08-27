from pypdf import PdfReader

pdf_path = "data/documents/1867_2023.pdf"
output_path = "data/processed/1867_2023.txt"

reader = PdfReader(pdf_path)

with open(output_path, "w", encoding="utf-8") as output_file:
    for page_number, page in enumerate(reader.pages, start=1):
        text = page.extract_text() or ""

        output_file.write(f"\n--- PAGE {page_number} ---\n")
        output_file.write(text)

print(f"Extracted {len(reader.pages)} pages.")
print(f"Saved text to: {output_path}")