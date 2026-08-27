input_path = "data/processed/1867_2023.txt"
output_path = "data/processed/1867_2023_chunks.txt"

with open(input_path, "r", encoding="utf-8") as input_file:
    text = input_file.read()

pages = text.split("--- PAGE ")

chunks = []

for page in pages:
    if not page.strip():
        continue

    lines = page.splitlines()

    page_number = lines[0].replace("---", "").strip()
    page_text = "\n".join(lines[1:]).strip()

    chunk_size = 1000

    for start in range(0, len(page_text), chunk_size):
        chunk_text = page_text[start:start + chunk_size].strip()

        if chunk_text:
            chunks.append(
                f"PAGE: {page_number}\n{chunk_text}\n--- END CHUNK ---\n"
            )

with open(output_path, "w", encoding="utf-8") as output_file:
    output_file.write("\n".join(chunks))

print(f"Created {len(chunks)} chunks.")
print(f"Saved chunks to: {output_path}")