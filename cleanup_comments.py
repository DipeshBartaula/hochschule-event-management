import os
import re

def remove_comments(content):
    # Pattern to match:
    # 1. Strings (double or single quoted) to avoid removing // or /* inside strings
    # 2. Block comments /* ... */
    # 3. Line comments // ...
    pattern = r'("[^"\\]*(?:\\.[^"\\]*)*"|\'[^\'\\]*(?:\\.[^\'\\]*)*\'|`[^`\\]*(?:\\.[^`\\]*)*`)|(/\*[^*]*\*+(?:[^/*][^*]*\*+)*+/\s*?)|(//.*?$)'
    
    def replacer(match):
        if match.group(1):
            return match.group(1)  # preserve strings
        else:
            return ""  # remove comments
            
    return re.sub(pattern, replacer, content, flags=re.DOTALL | re.MULTILINE)

def clean_file(filepath):
    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = remove_comments(content)
        
        # Remove empty lines resulting from comment removal (optional, but good for cleanup)
        # This regex removes lines that were just comments or whitespace
        new_content = re.sub(r'^\s*$\n', '', new_content, flags=re.MULTILINE)

        if content != new_content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Cleaned: {filepath}")
        else:
            # print(f"No comments found: {filepath}")
            pass
            
    except Exception as e:
        print(f"Error processing {filepath}: {e}")

def main():
    target_extensions = {'.js', '.jsx', '.ts', '.tsx', '.css'}
    root_dir = os.getcwd()
    
    print(f"Starting cleanup in {root_dir}")
    
    for dirpath, dirnames, filenames in os.walk(root_dir):
        # Skip node_modules and hidden dirs
        if 'node_modules' in dirpath or '.git' in dirpath:
            continue
            
        for filename in filenames:
            ext = os.path.splitext(filename)[1].lower()
            if ext in target_extensions:
                filepath = os.path.join(dirpath, filename)
                clean_file(filepath)

if __name__ == "__main__":
    main()
