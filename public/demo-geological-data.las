~VERSION INFORMATION
VERS.    2.0  : CWLS LOG ASCII STANDARD - VERSION 2.0
WRAP.    NO   : ONE LINE PER DEPTH STEP
DLM .    SPACE: DELIMITING CHARACTER BETWEEN DATA COLUMNS
~WELL INFORMATION BLOCK
#MNEM.UNIT    DATA                    DESCRIPTION
#---------    --------------------    -------------------------
STRT .M      100.0000                : START DEPTH
STOP .M      500.0000                : STOP DEPTH  
STEP .M      0.5000                  : STEP INCREMENT
NULL .       -999.25                 : NULL VALUE
COMP .       SURFACE BLASTING DEMO   : COMPANY
WELL .       DEMO-WELL-001           : WELL NAME
FLD  .       DEMO MINING FIELD       : FIELD
LOC  .       SECTION 15-T2N-R3W      : LOCATION
CNTY .       DEMO COUNTY            : COUNTY
STAT .       DEMO STATE             : STATE
CTRY .       DEMO COUNTRY           : COUNTRY
SRVC .       GEOLOGICAL SURVEY      : SERVICE COMPANY
DATE .       16-SEP-2025            : LOG DATE
UWI  .       DEMO-001               : UNIQUE WELL ID
~CURVE INFORMATION BLOCK
#MNEM.UNIT    API CODE    DESCRIPTION
#---------    --------    -------------------------
DEPT .M                  : DEPTH
LITH .       UNITLESS    : LITHOLOGY CODE (1=GRANITE, 2=LIMESTONE, 3=SANDSTONE, 4=SHALE, 5=COAL)
DENS .KG/M3              : BULK DENSITY
PORO .FRAC               : POROSITY
COMP .MPA                : COMPRESSIVE STRENGTH
HARD .       UNITLESS    : HARDNESS SCALE (1-10)
FRAC .       UNITLESS    : FRACTURE DENSITY (FRACTURES/M)
QUAL .       UNITLESS    : ROCK QUALITY DESIGNATION (0-100)
ALTI .M                  : ALTITUDE/ELEVATION
XPOS .M                  : X COORDINATE (UTM)
YPOS .M                  : Y COORDINATE (UTM)
~PARAMETER INFORMATION BLOCK
#MNEM.UNIT    VALUE       DESCRIPTION
#---------    ----------  -------------------------
BHT  .DEGC   25.0        : BOTTOM HOLE TEMPERATURE
BS   .MM     152.4       : BIT SIZE
FD   .KG/M3  1200.0      : FLUID DENSITY
MATR .       GRANITE     : MATRIX MATERIAL
RMF  .OHMM   0.216       : MUD FILTRATE RESISTIVITY
DFD  .KG/M3  1525.0      : DRILLING FLUID DENSITY
~ASCII LOG DATA
DEPT    LITH    DENS     PORO    COMP    HARD    FRAC    QUAL    ALTI    XPOS      YPOS
100.0   1       2650.0   0.05    150.0   8       2.5     85      1200    500000    4000000
100.5   1       2655.0   0.04    152.0   8       2.3     87      1199.5  500000    4000000
101.0   1       2648.0   0.06    148.0   8       2.7     83      1199.0  500000    4000000
101.5   1       2652.0   0.05    151.0   8       2.4     86      1198.5  500000    4000000
102.0   1       2650.0   0.05    150.0   8       2.5     85      1198.0  500000    4000000
102.5   2       2710.0   0.12    120.0   6       1.8     75      1197.5  500000    4000000
103.0   2       2715.0   0.11    122.0   6       1.7     77      1197.0  500000    4000000
103.5   2       2708.0   0.13    118.0   6       1.9     73      1196.5  500000    4000000
104.0   2       2712.0   0.12    121.0   6       1.8     76      1196.0  500000    4000000
104.5   2       2710.0   0.12    120.0   6       1.8     75      1195.5  500000    4000000
105.0   3       2450.0   0.18    85.0    5       3.2     65      1195.0  500000    4000000
105.5   3       2455.0   0.17    87.0    5       3.1     67      1194.5  500000    4000000
106.0   3       2448.0   0.19    83.0    5       3.3     63      1194.0  500000    4000000
106.5   3       2452.0   0.18    86.0    5       3.2     66      1193.5  500000    4000000
107.0   3       2450.0   0.18    85.0    5       3.2     65      1193.0  500000    4000000
107.5   4       2350.0   0.25    45.0    3       4.5     40      1192.5  500000    4000000
108.0   4       2355.0   0.24    47.0    3       4.3     42      1192.0  500000    4000000
108.5   4       2348.0   0.26    43.0    3       4.7     38      1191.5  500000    4000000
109.0   4       2352.0   0.25    46.0    3       4.4     41      1191.0  500000    4000000
109.5   4       2350.0   0.25    45.0    3       4.5     40      1190.5  500000    4000000
110.0   5       1400.0   0.35    25.0    2       6.8     20      1190.0  500000    4000000
110.5   5       1405.0   0.34    27.0    2       6.5     22      1189.5  500000    4000000
111.0   5       1398.0   0.36    23.0    2       7.0     18      1189.0  500000    4000000
111.5   5       1402.0   0.35    26.0    2       6.7     21      1188.5  500000    4000000
112.0   5       1400.0   0.35    25.0    2       6.8     20      1188.0  500000    4000000
112.5   1       2650.0   0.05    150.0   8       2.5     85      1187.5  500000    4000000
113.0   1       2655.0   0.04    152.0   8       2.3     87      1187.0  500000    4000000
113.5   1       2648.0   0.06    148.0   8       2.7     83      1186.5  500000    4000000
114.0   1       2652.0   0.05    151.0   8       2.4     86      1186.0  500000    4000000
114.5   1       2650.0   0.05    150.0   8       2.5     85      1185.5  500000    4000000
115.0   2       2710.0   0.12    120.0   6       1.8     75      1185.0  500000    4000000
115.5   2       2715.0   0.11    122.0   6       1.7     77      1184.5  500000    4000000
116.0   2       2708.0   0.13    118.0   6       1.9     73      1184.0  500000    4000000
116.5   2       2712.0   0.12    121.0   6       1.8     76      1183.5  500000    4000000
117.0   2       2710.0   0.12    120.0   6       1.8     75      1183.0  500000    4000000
117.5   3       2450.0   0.18    85.0    5       3.2     65      1182.5  500000    4000000
118.0   3       2455.0   0.17    87.0    5       3.1     67      1182.0  500000    4000000
118.5   3       2448.0   0.19    83.0    5       3.3     63      1181.5  500000    4000000
119.0   3       2452.0   0.18    86.0    5       3.2     66      1181.0  500000    4000000
119.5   3       2450.0   0.18    85.0    5       3.2     65      1180.5  500000    4000000
120.0   1       2650.0   0.05    150.0   8       2.5     85      1180.0  500000    4000000