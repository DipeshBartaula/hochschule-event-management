import os

def find_broken_files(root_dir):
    print(f"Scanning {root_dir}...")
    broken_files = []
    report_path = 'broken_files_report.txt'
    
    with open(report_path, 'w', encoding='utf-8') as report:
        for dirpath, _, filenames in os.walk(root_dir):
            if 'node_modules' in dirpath:
                continue
                
            for filename in filenames:
                if filename.endswith(('.js', '.jsx', '.ts', '.tsx')):
                    filepath = os.path.join(dirpath, filename)
                    try:
                        with open(filepath, 'r', encoding='utf-8') as f:
                            lines = f.readlines()
                        
                        for i, line in enumerate(lines):
                            stripped = line.strip()
                            # Check for odd number of backticks
                            if line.count('`') % 2 != 0:
                                msg = f"Potential BROKEN line (odd backticks) in {filepath}:{i+1}\n  Line: {stripped}\n"
                                print(msg)
                                report.write(msg)
                                broken_files.append(filepath)
                            # Check for broken URL patterns or broken src attributes
                            elif (stripped.endswith('http:') or 
                                  stripped.endswith('https:') or 
                                  stripped.endswith('src={`') or 
                                  stripped.endswith('href={`')):
                                
                                msg = f"Potential BROKEN line (URL) in {filepath}:{i+1}\n  Line: {stripped}\n"
                                print(msg)
                                report.write(msg)
                                broken_files.append(filepath)
                    except Exception as e:
                        print(f"Error reading {filepath}: {e}")

    return broken_files

find_broken_files('d:\\gdsd-project-group-3\\Frontend\\event-craft\\src')
