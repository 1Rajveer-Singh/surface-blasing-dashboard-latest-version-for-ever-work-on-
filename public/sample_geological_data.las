~Version Information Section
VERS.                 2.0:   CWLS LOG ASCII STANDARD -VERSION 2.0
WRAP.                  NO:   ONE LINE PER DEPTH STEP

~Well Information Section
#MNEM.UNIT                  DATA                    DESCRIPTION
#---------              ------------                 ----------------------
STRT.M                      0.0                    : START DEPTH
STOP.M                      100.0                  : STOP DEPTH  
STEP.M                      0.5                    : STEP 
NULL.                       -999.25                : NULL VALUE
COMP.                       Surface Blasting Co.   : COMPANY
WELL.                       Test Well 001          : WELL
FLD .                       Test Field             : FIELD
LOC .                       Test Location          : LOCATION
PROV.                       Test Province          : PROVINCE 
SRVC.                       Test Service Co.       : SERVICE COMPANY
DATE.                       2024-01-15             : LOG DATE
UWI .                       100123456789000000     : UNIQUE WELL ID

~Curve Information Section
#MNEM.UNIT    API CODES                   DESCRIPTION
#---------  ------------               ----------------------
DEPT.M                                 : Depth
GR  .GAPI     45 310 01 00             : Gamma Ray
NPHI.V/V      42 890 00 00             : Neutron Porosity - Sandstone
RHOB.G/C3     45 350 01 00             : Bulk Density
RT  .OHMM     45 120 00 00             : True Resistivity
SP  .MV       45 040 01 00             : Spontaneous Potential
CALI.IN       45 280 01 00             : Caliper

~Parameter Information Section
#MNEM.UNIT     VALUE                    DESCRIPTION
#---------   -----------                ----------------------
MUD .         GEL CHEM                 : MUD TYPE
BHT .DEGC     35.5                     : BOTTOM HOLE TEMPERATURE
BS  .MM       200.0                    : BIT SIZE
FD  .K/M3     1000.0                   : FLUID DENSITY
MATR.         SAND                     : NEUTRON MATRIX
MDEN.         2.8                      : LOGGING MATRIX DENSITY
RMF .OHMM     0.216                    : MUD FILTRATE RESISTIVITY
DFD .K/M3     1525.0                   : DRILL FLUID DENSITY

~Other Information Section
The logging tools became stuck at 67 meters causing the data
between 67 and 68 meters to be invalid.

~ASCII Log Data Section
~DEPT     GR      NPHI    RHOB    RT      SP      CALI
0.5       45.45   0.45    1.48    0.4     -16.0   204.0
1.0       46.23   0.44    1.52    0.5     -15.8   203.5
1.5       47.01   0.43    1.56    0.6     -15.6   203.0
2.0       47.79   0.42    1.60    0.7     -15.4   202.5
2.5       48.57   0.41    1.64    0.8     -15.2   202.0
3.0       49.35   0.40    1.68    0.9     -15.0   201.5
3.5       50.13   0.39    1.72    1.0     -14.8   201.0
4.0       50.91   0.38    1.76    1.1     -14.6   200.5
4.5       51.69   0.37    1.80    1.2     -14.4   200.0
5.0       52.47   0.36    1.84    1.3     -14.2   199.5
5.5       53.25   0.35    1.88    1.4     -14.0   199.0
6.0       54.03   0.34    1.92    1.5     -13.8   198.5
6.5       54.81   0.33    1.96    1.6     -13.6   198.0
7.0       55.59   0.32    2.00    1.7     -13.4   197.5
7.5       56.37   0.31    2.04    1.8     -13.2   197.0
8.0       57.15   0.30    2.08    1.9     -13.0   196.5
8.5       57.93   0.29    2.12    2.0     -12.8   196.0
9.0       58.71   0.28    2.16    2.1     -12.6   195.5
9.5       59.49   0.27    2.20    2.2     -12.4   195.0
10.0      60.27   0.26    2.24    2.3     -12.2   194.5
10.5      61.05   0.25    2.28    2.4     -12.0   194.0
11.0      61.83   0.24    2.32    2.5     -11.8   193.5
11.5      62.61   0.23    2.36    2.6     -11.6   193.0
12.0      63.39   0.22    2.40    2.7     -11.4   192.5
12.5      64.17   0.21    2.44    2.8     -11.2   192.0
13.0      64.95   0.20    2.48    2.9     -11.0   191.5
13.5      65.73   0.19    2.52    3.0     -10.8   191.0
14.0      66.51   0.18    2.56    3.1     -10.6   190.5
14.5      67.29   0.17    2.60    3.2     -10.4   190.0
15.0      68.07   0.16    2.64    3.3     -10.2   189.5
15.5      68.85   0.15    2.68    3.4     -10.0   189.0
16.0      69.63   0.14    2.72    3.5     -9.8    188.5
16.5      70.41   0.13    2.76    3.6     -9.6    188.0
17.0      71.19   0.12    2.80    3.7     -9.4    187.5
17.5      71.97   0.11    2.84    3.8     -9.2    187.0
18.0      72.75   0.10    2.88    3.9     -9.0    186.5
18.5      73.53   0.09    2.92    4.0     -8.8    186.0
19.0      74.31   0.08    2.96    4.1     -8.6    185.5
19.5      75.09   0.07    3.00    4.2     -8.4    185.0
20.0      75.87   0.06    3.04    4.3     -8.2    184.5
