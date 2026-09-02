import os

input_folder = "data/processed"
output_folder = "data/processed"

chunk_size = 1000

# Process every .txt file in the processed folder
for filename in os.listdir(input_folder):

    # Skip chunk files and process only original extracted text files
    if filename.lower().endswith(".txt") and not filename.endswith("_chunks.txt"):

        input_path = os.path.join(input_folder, filename)

        # Create matching chunk filename
        base_name = os.path.splitext(filename)[0]
        output_filename = f"{base_name}_chunks.txt"
        output_path = os.path.join(output_folder, output_filename)

        # Read extracted text
        with open(input_path, "r", encoding="utf-8") as input_file:
            text = input_file.read()

        pages = text.split("--- PAGE ")

        chunks = []

        # Process each page
        for page in pages:

            if not page.strip():
                continue

            lines = page.splitlines()

            page_number = lines[0].replace("---", "").strip()
            page_text = "\n".join(lines[1:]).strip()

            # Split page into chunks
            for start in range(0, len(page_text), chunk_size):

                chunk_text = page_text[start:start + chunk_size].strip()

                if chunk_text:
                    chunks.append(
                        f"PAGE: {page_number}\n"
                        f"{chunk_text}\n"
                        f"--- END CHUNK ---\n"
                    )

        # Save chunks
        with open(output_path, "w", encoding="utf-8") as output_file:
            output_file.write("\n".join(chunks))

        print(f"Created {len(chunks)} chunks from {filename}")
        print(f"Saved chunks to: {output_path}\n")