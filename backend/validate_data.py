import json

def validate_data():
    """Validate the repaired JSON data"""
    
    # Read the repaired file
    with open('public/CleanRecords_api.json', 'r', encoding='utf-8') as f:
        json_data = json.load(f)
    
    data = json_data.get('data', [])
    print(f"Total records: {len(data)}")
    
    # Count different types of records
    valid_records = 0
    corrupted_records = 0
    incomplete_records = 0
    
    required_fields = [
        'blastcode', 'minename', 'pitname', 'benchname', 'zonename',
        'blastdate', 'blasttime', 'rock_name', 'rock_density', 'burden',
        'holedia', 'spacing', 'hole_depth', 'total_explosive_kg'
    ]
    
    for i, record in enumerate(data):
        # Check if it's still corrupted
        if "blastcode_minename_pitname_benchname_zonename_blastdate_blasttime_rock" in record:
            corrupted_records += 1
            if i < 10:  # Show first 10 corrupted record IDs
                blastcode = record.get("blastcode_minename_pitname_benchname_zonename_blastdate_blasttime_rock", "")
                print(f"Still corrupted: {blastcode}")
        else:
            # Check if it has all required fields
            has_all_fields = all(field in record for field in required_fields)
            if has_all_fields and record.get('blastcode', 0) > 0:
                valid_records += 1
            else:
                incomplete_records += 1
                if incomplete_records < 5:  # Show first 5 incomplete records
                    print(f"Incomplete record {i}: blastcode={record.get('blastcode', 'missing')}")
    
    print(f"\nSummary:")
    print(f"Valid records: {valid_records}")
    print(f"Still corrupted: {corrupted_records}")
    print(f"Incomplete records: {incomplete_records}")
    print(f"Total: {valid_records + corrupted_records + incomplete_records}")
    
    # Check some sample data
    if valid_records > 0:
        print(f"\nSample valid record:")
        for record in data:
            if record.get('blastcode', 0) > 0 and 'blastcode_minename_pitname_benchname_zonename_blastdate_blasttime_rock' not in record:
                print(f"  Blastcode: {record['blastcode']}")
                print(f"  Mine: {record['minename']}")
                print(f"  Date: {record['blastdate']}")
                print(f"  Rock: {record['rock_name']}")
                print(f"  Explosive: {record['total_explosive_kg']} kg")
                break
    
    return valid_records, corrupted_records, incomplete_records

if __name__ == "__main__":
    validate_data()
