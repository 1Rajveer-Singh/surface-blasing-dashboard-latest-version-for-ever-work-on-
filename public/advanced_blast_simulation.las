~VERSION INFORMATION
 VERS.                          2.0 :   CWLS LOG ASCII STANDARD -VERSION 2.0
 WRAP.                          NO  :   ONE LINE PER DEPTH STEP
~WELL INFORMATION 
#MNEM.UNIT              DATA                       DESCRIPTION
#----- -----            ----------               -------------------------
STRT    .M              0.0000                :START DEPTH
STOP    .M              200.0000              :STOP DEPTH
STEP    .M              5.0000                :STEP 
NULL    .               -999.25               :NULL VALUE
COMP    .               Advanced Mining Corp  :COMPANY
WELL    .               BLAST_SIM_002         :WELL
FLD     .               Quarry Field Alpha    :FIELD
LOC     .               Mining District 7     :LOCATION
PROV    .               Resource Province     :PROVINCE 
SRVC    .               GeoTech Services      :SERVICE COMPANY
DATE    .               15-AUG-2025           :DATE
UWI     .               BLAST002              :UNIQUE WELL ID
API     .               SB-002-2025           :API NUMBER
~CURVE INFORMATION
#MNEM.UNIT              API CODES                   DESCRIPTION
#--------  -----        ------------                -------------------------
DEPT    .M                                     :  1  DEPTH
GR      .API             45 310 01 00          :  2  GAMMA RAY
RHOB    .G/C3            45 350 02 00          :  3  BULK DENSITY
NPHI    .V/V             45 890 00 00          :  4  NEUTRON POROSITY
RQD     .%               45 270 01 00          :  5  ROCK QUALITY DESIGNATION
LITH    .CODE            45 200 01 00          :  6  LITHOLOGY CODE
HARD    .MPA             45 180 01 00          :  7  ROCK HARDNESS
FRAC    ./M              45 190 01 00          :  8  FRACTURE DENSITY
UCS     .MPA             45 185 01 00          :  9  UNCONFINED COMPRESSIVE STRENGTH
ABRAS   .              45 220 01 00          : 10  ABRASION INDEX
~PARAMETER INFORMATION
#MNEM.UNIT              VALUE             DESCRIPTION
#---------  -----       -----             -------------------------
MUD     .               WATER BASE        :MUD TYPE
BHT     .DEGC           28.5              :BOTTOM HOLE TEMPERATURE
BS      .MM             200.0             :BIT SIZE
FD      .K/M3           1050.0            :FLUID DENSITY
MATR    .               SANDSTONE         :NEUTRON MATRIX
MDEN    .G/C3           2.65              :LOGGING MATRIX DENSITY
MNEM    .               SP                :NEUTRON POROSITY MATRIX
RMF     .OHMM           0.185             :MUD FILTRATE RESISTIVITY
RTEMP   .DEGC           28.5              :RESISTIVITY TEMPERATURE
COUNTRY .               TRAINING          :COUNTRY
COUNTY  .               SAMPLE            :COUNTY
~OTHER
     Note: Advanced LAS file for Surface Blasting Dashboard 3D Geological
     Viewer and Blast Simulator. Enhanced data with additional parameters
     for comprehensive blast design analysis.
     
     Lithology Codes:
     1 = Sandstone (Quartzitic sandstone, good blastability)
     2 = Shale (Mudstone/Shale, poor stability)
     3 = Limestone (Dolomitic limestone, excellent for aggregate)
     4 = Coal Seam (Bituminous coal, very soft)
     5 = Granite (Granite intrusion, very hard)
     6 = Conglomerate (Mixed clastic rock)
     
     Rock Quality Designation (RQD):
     0-25%  = Very Poor (Highly fractured)
     25-50% = Poor (Fractured)
     50-75% = Fair (Moderately fractured)
     75-90% = Good (Slightly fractured)
     90-100% = Excellent (Intact rock)
     
     Blast Design Parameters:
     - UCS: Unconfined Compressive Strength
     - ABRAS: Abrasion resistance index
     - FRAC: Natural fracture frequency
     - HARD: Rock hardness (Schmidt hammer)
~ASCII
#DEPT     GR     RHOB   NPHI   RQD    LITH   HARD   FRAC   UCS    ABRAS
#M        API    G/C3   V/V    %      CODE   MPA    /M     MPA    INDEX
#-------- ------ ------ ------ ------ ------ ------ ------ ------ ------
  0.00    42.5   2.38   0.14   88.0   1      125.0  1.9    85.0   6.2
  5.00    48.2   2.42   0.13   82.0   1      132.0  2.1    92.0   6.4
 10.00    51.8   2.45   0.11   85.0   1      138.0  1.7    98.0   6.8
 15.00    58.5   2.40   0.16   78.0   1      128.0  2.3    88.0   6.1
 20.00    75.2   2.32   0.20   68.0   2      102.0  2.8    65.0   4.2
 25.00    82.1   2.28   0.25   62.0   2      95.0   3.2    58.0   3.8
 30.00    88.7   2.25   0.28   58.0   2      88.0   3.6    52.0   3.5
 35.00    76.5   2.30   0.22   65.0   2      98.0   3.0    62.0   4.0
 40.00    35.8   2.71   0.07   94.0   3      185.0  1.1    155.0  8.5
 45.00    32.2   2.73   0.06   96.0   3      192.0  0.8    168.0  8.8
 50.00    38.5   2.69   0.08   91.0   3      178.0  1.3    148.0  8.2
 55.00    41.2   2.68   0.09   89.0   3      172.0  1.5    142.0  8.0
 60.00    44.8   2.66   0.10   87.0   3      168.0  1.7    138.0  7.8
 65.00    128.5  2.18   0.38   42.0   4      58.0   5.8    25.0   1.8
 70.00    135.2  2.15   0.42   38.0   4      52.0   6.2    22.0   1.5
 75.00    122.8  2.21   0.35   46.0   4      65.0   5.4    28.0   2.1
 80.00    95.5   2.62   0.17   75.0   5      225.0  2.5    185.0  9.2
 85.00    102.8  2.58   0.19   72.0   5      218.0  2.8    178.0  9.0
 90.00    108.2  2.55   0.21   68.0   5      210.0  3.1    172.0  8.8
 95.00    98.7   2.60   0.18   76.0   5      232.0  2.4    192.0  9.4
100.00    72.5   2.44   0.15   81.0   1      148.0  2.2    105.0  6.5
105.00    68.8   2.46   0.14   84.0   1      152.0  2.0    108.0  6.7
110.00    58.2   2.41   0.17   77.0   1      132.0  2.4    92.0   6.2
115.00    62.5   2.43   0.16   79.0   1      142.0  2.1    98.0   6.4
120.00    85.8   2.33   0.24   64.0   2      95.0   3.4    58.0   3.9
125.00    91.2   2.31   0.26   61.0   2      88.0   3.7    54.0   3.6
130.00    42.8   2.70   0.07   92.0   3      188.0  1.2    158.0  8.4
135.00    38.5   2.72   0.06   94.0   3      195.0  0.9    165.0  8.7
140.00    115.5  2.22   0.31   48.0   4      68.0   4.9    32.0   2.2
145.00    118.8  2.20   0.33   45.0   4      72.0   5.1    35.0   2.4
150.00    105.2  2.59   0.20   71.0   5      222.0  2.9    182.0  9.1
155.00    112.8  2.56   0.22   69.0   5      215.0  3.2    175.0  8.9
160.00    78.5   2.48   0.12   86.0   6      165.0  1.8    125.0  7.2
165.00    82.2   2.45   0.14   83.0   6      158.0  2.0    118.0  7.0
170.00    75.8   2.51   0.11   89.0   6      172.0  1.6    132.0  7.4
175.00    68.5   2.54   0.09   91.0   6      178.0  1.4    138.0  7.6
180.00    55.2   2.43   0.16   78.0   1      135.0  2.3    95.0   6.3
185.00    48.8   2.46   0.13   82.0   1      142.0  2.0    102.0  6.6
190.00    92.5   2.29   0.27   59.0   2      85.0   3.8    51.0   3.4
195.00    108.2  2.57   0.21   70.0   5      228.0  2.7    188.0  9.3
200.00    95.8   2.61   0.18   74.0   5      235.0  2.6    195.0  9.5
