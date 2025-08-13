import json
import re

def parse_corrupted_record(record):
    """Parse a corrupted record and return a properly formatted record"""
    
    # Get all the data parts
    first_field = record.get("blastcode_minename_pitname_benchname_zonename_blastdate_blasttime_rock", "") or ""
    blasted_column = record.get("blasted_column", "") or ""
    charge_expcode_column = record.get("charge_expcode_column", "") or ""
    
    # Parse blastcode, minename, pitname from first field
    if "," in first_field:
        first_parts = [p.strip() for p in first_field.split(",")]
        blastcode = int(first_parts[0]) if first_parts[0].isdigit() else 0
        minename = first_parts[1] if len(first_parts) > 1 else ""
        pitname = first_parts[2] if len(first_parts) > 2 else ""
    else:
        return None
    
    # Combine all the main data
    all_data = blasted_column + "," + charge_expcode_column
    values = [v.strip() for v in all_data.split(",") if v.strip()]
    
    if len(values) < 30:  # Need at least basic data
        print(f"Insufficient data for blastcode {blastcode}: {len(values)} values")
        return None
    
    # Extract benchname from other fields
    benchname_parts = []
    for key in ["name_rock", "density_burden_holedia_spacing_hole", "depth_sremming", "length_bench", "height_face"]:
        if key in record and record[key]:
            benchname_parts.append(str(record[key]))
    
    benchname = " ".join(benchname_parts) if benchname_parts else "Unknown Bench"
    
    # Extract zone from other fields  
    zonename_parts = []
    for key in ["length_hole", "angle_total", "rows_hole"]:
        if key in record and record[key]:
            zonename_parts.append(str(record[key]))
    
    zonename = " ".join(zonename_parts) if zonename_parts else "Unknown Zone"
    
    try:
        # Parse values from the concatenated string
        # Pattern: "viper,22-04-2023,18:33:02,SANDSTONE,2.35,6,381,7,16,6,16,0,0,4,21,SME,bulk,21,1.15,5,655.22,,0,0,0,0,33163.2,14112,13774.32,98.7,33163.2,126,336,35,0,0,758825.5,25357.5,,,336,,,2.41,2.41,0,0,0,1030"
        
        def safe_float(val, default=0.0):
            if val and val.replace('.', '').replace('-', '').isdigit():
                return float(val)
            return default
        
        def safe_int(val, default=0):
            if val and val.isdigit():
                return int(val)
            return default
        
        def safe_bool(val, default=False):
            return val not in ["0", "false", "False", ""] if val else default
        
        return {
            "blastcode": blastcode,
            "minename": minename,
            "pitname": pitname + " Section",
            "benchname": benchname,
            "zonename": zonename,
            "blastdate": values[1] if len(values) > 1 else "",
            "blasttime": values[2] if len(values) > 2 else "",
            "rock_name": values[3] if len(values) > 3 else "",
            "rock_density": safe_float(values[4]) if len(values) > 4 else 0.0,
            "burden": safe_float(values[5]) if len(values) > 5 else 0.0,
            "holedia": safe_int(values[6]) if len(values) > 6 else 0,
            "spacing": safe_float(values[7]) if len(values) > 7 else 0.0,
            "hole_depth": safe_float(values[8]) if len(values) > 8 else 0.0,
            "sremming_length": safe_float(values[9]) if len(values) > 9 else 0.0,
            "bench_height": safe_float(values[10]) if len(values) > 10 else 0.0,
            "face_length": safe_float(values[11]) if len(values) > 11 else 0.0,
            "hole_angle": safe_bool(values[12]) if len(values) > 12 else False,
            "total_rows": safe_int(values[13]) if len(values) > 13 else 0,
            "hole_blasted": safe_int(values[14]) if len(values) > 14 else 0,
            "column_charge": values[15] + " " + values[16] if len(values) > 16 else "",
            "expcode": safe_int(values[17]) if len(values) > 17 else 0,
            "column_charge_density": safe_float(values[18]) if len(values) > 18 else 0.0,
            "avg_column_charge_length": safe_float(values[19]) if len(values) > 19 else 0.0,
            "avg_col_weight": safe_float(values[20]) if len(values) > 20 else 0.0,
            "base_exp_charge": safe_bool(values[21]) if len(values) > 21 else False,
            "base_exp_density": safe_float(values[22]) if len(values) > 22 else 0.0,
            "avg_base_exp_length": safe_float(values[23]) if len(values) > 23 else 0.0,
            "base_exp_weight": safe_bool(values[24]) if len(values) > 24 else False,
            "booster_length": safe_float(values[25]) if len(values) > 25 else 0.0,
            "production_ton_therotical": safe_float(values[26]) if len(values) > 26 else 0.0,
            "prodution_therotical_vol": safe_float(values[27]) if len(values) > 27 else 0.0,
            "total_explosive_kg": safe_float(values[28]) if len(values) > 28 else 0.0,
            "drill_factor": safe_float(values[29]) if len(values) > 29 else 0.0,
            "ton_recover": safe_float(values[30]) if len(values) > 30 else 0.0,
            "tot_stem": safe_float(values[31]) if len(values) > 31 else 0.0,
            "total_drill_mtr": safe_float(values[32]) if len(values) > 32 else 0.0,
            "flyrock": safe_float(values[33]) if len(values) > 33 else 0.0,
            "air_blast": safe_float(values[34]) if len(values) > 34 else 0.0,
            "ppv": safe_float(values[35]) if len(values) > 35 else 0.0,
            "total_exp_cost": safe_float(values[36]) if len(values) > 36 else 0.0,
            "blast_accessoriesdelay_cost": safe_float(values[37]) if len(values) > 37 else 0.0,
            "drillcostperm": safe_float(values[38]) if len(values) > 38 else 0.0,
            "drilling_cost": safe_float(values[39]) if len(values) > 39 else 0.0,
            "total_drill": safe_float(values[40]) if len(values) > 40 else 0.0,
            "man_power_and_accociated_cost": safe_bool(values[41]) if len(values) > 41 else False,
            "man_power_cost": safe_float(values[42]) if len(values) > 42 else 0.0,
            "actual_pf_ton_kg": safe_float(values[43]) if len(values) > 43 else 0.0,
            "theoretical_pf_ton_kg": safe_float(values[44]) if len(values) > 44 else 0.0,
            "frag_over_size": safe_float(values[45]) if len(values) > 45 else 0.0,
            "frag_under_size": safe_float(values[46]) if len(values) > 46 else 0.0,
            "frag_in_range": safe_float(values[47]) if len(values) > 47 else 0.0,
            "fragmentation_p80": safe_float(values[48]) if len(values) > 48 else 0.0
        }
        
    except (ValueError, IndexError) as e:
        print(f"Error parsing record {blastcode}: {e}")
        return None

def fix_json_file():
    """Fix the corrupted JSON file"""
    
    # Read the original file
    with open('public/CleanRecords_api.json', 'r', encoding='utf-8') as f:
        json_data = json.load(f)
    
    # Get the data array
    data = json_data.get('data', [])
    print(f"Total records: {len(data)}")
    
    fixed_count = 0
    corrupted_indices = []
    
    # Find and fix corrupted records
    for i, record in enumerate(data):
        # Check if this is a corrupted record
        if "blastcode_minename_pitname_benchname_zonename_blastdate_blasttime_rock" in record:
            corrupted_indices.append(i)
            # Parse and fix the record
            fixed_record = parse_corrupted_record(record)
            if fixed_record:
                data[i] = fixed_record
                fixed_count += 1
                print(f"Fixed record {i}: blastcode {fixed_record['blastcode']}")
    
    print(f"Found {len(corrupted_indices)} corrupted records")
    print(f"Successfully fixed {fixed_count} records")
    
    # Update the JSON structure
    json_data['data'] = data
    
    # Write the fixed data back to file
    with open('public/CleanRecords_api.json', 'w', encoding='utf-8') as f:
        json.dump(json_data, f, indent=2, ensure_ascii=False)
    
    print("File has been repaired and saved!")
    return fixed_count

if __name__ == "__main__":
    fix_json_file()
