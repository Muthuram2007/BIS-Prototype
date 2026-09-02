from pypdf import PdfReader
import os

input_folder = "data/documents"
output_folder = "data/processed"

# Process every PDF in the documents folder
for filename in os.listdir(input_folder):

    if filename.lower().endswith(".pdf"):

        pdf_path = os.path.join(input_folder, filename)

        # Create matching .txt filename
        output_filename = filename.replace(".pdf", ".txt")
        output_path = os.path.join(output_folder, output_filename)

        reader = PdfReader(pdf_path)

        with open(output_path, "w", encoding="utf-8") as output_file:

            for page_number, page in enumerate(reader.pages, start=1):

                text = page.extract_text() or ""

                output_file.write(f"\n--- PAGE {page_number} ---\n")
                output_file.write(text)

        print(f"Extracted {len(reader.pages)} pages from {filename}")
        print(f"Saved text to: {output_path}\n")