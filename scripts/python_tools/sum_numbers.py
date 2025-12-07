import sys
import json

def sum_numbers():
    try:
        # Read from stdin
        input_data = sys.stdin.read()
        if not input_data:
            raise ValueError("No input provided")
            
        data = json.loads(input_data)
        numbers = data.get("numbers", [])
        
        if not isinstance(numbers, list):
            raise ValueError("Input 'numbers' must be a list")
            
        result = sum(numbers)
        
        # Write to stdout
        print(json.dumps({"result": result}))
        
    except Exception as e:
        # Write error to stderr (or stdout with error field)
        print(json.dumps({"error": str(e)}))
        sys.exit(1)

if __name__ == "__main__":
    sum_numbers()
