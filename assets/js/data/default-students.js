(function () {
  "use strict";

  window.DEFAULT_STUDENTS_CSV = `Group,No,Full Name,Matric No,Department,Level,Score
1,1,Taiwo Deborah Oyinkansola,EDUC2402006,Computer Science,200,70
1,2,Gbadamosi Emmanuel Jolaoluwa,EDUC2402024,Computer Science,200,65
1,3,Sulaiman Joshua Olorunfunmibi,EDUC2402029,Computer Science,200,70
1,4,Ismaeel Ayoola Drammel,EDUC2402021,Computer Science,200,80
1,5,Akintan Precious Oluwafunmilayo,EDUC250202006,Computer Science,200,65
1,6,Olalere Faithia Bisola,EDUC2402125,Computer Science,200,70
1,7,Dehinbo Omolobake Titilayo,EDUC250202004,Computer Science,200,60
1,8,Igbokoyi Samuel Oluwatunmininu,EDUC2402034,Computer Science,200,80
1,9,Durosaiye Pamilerin Emmanuel,EDUC2402014,Computer Science,200,65
1,10,Israel Oluwaseyi Oluwayemi,EDUC2402019,Computer Science,200,80
1,11,Gbebikan Hammed Oluwatosin,EDUC2402128,Computer Science,200,75
1,12,Godswill Victoria O.,EDUC2402065,Computer Science,200,60
1,13,Okorotete Emmanuel Jonathan,EDUC2402136,Computer Science,200,70
1,14,Akinya Samson Temitayo,EDUC2402010,Computer Science,200,75
1,15,Alabi Oluwakemi Ibukunoluwa,EDUC250202001,Computer Science,200,80
1,16,Oluwatobi Opeoluwa Israel,EDUC2402040,Computer Science,200,60
1,17,Agunbiade Oluwaleumilayo Teniola,EDUC2402094,Computer Science,200,75
2,1,Oluwadare Daniel Oluwapelumi,EDUC2402139,Computer Science,200,70
2,2,Ajibade John Bankole,EDUC2402017,Computer Science,200,70
2,3,Kolawole Oluwafemi Marvellous,EDUC2402025,Computer Science,200,65
2,4,Arole Aliyah Ayomikun,EDUC2402048,Computer Science,200,80
2,5,Onigbode Nurudeen Oluwaseun,EDUC2402055,Computer Science,200,65
2,6,Ohuneye Hannah Ayomikun,EDUC2402070,Computer Science,200,70
2,7,Bankole Demilade Emmanuel,EDUC2402089,Computer Science,200,
2,8,Okeowo Adedoyin Adeola,EDUC2402126,Computer Science,200,
2,9,Ilori Eniola Toba,EDUC250202007,Computer Science,200,70
2,10,Solademi Abdullahi Abefe,EDUC250202010,Computer Science,200,70
2,11,Adetola Opeyemi Adams,EDUC250202004,Computer Science,200,80
2,12,Utuk Emmanuel Joseph,EDUC2402060,Computer Science,200,75
2,13,Adeyeye Excel Adesola,EDUC2402026,Computer Science,200,75
2,14,Adekunle Toheeb Oluwadamilare,EDUC2402057,Computer Science,200,
2,15,Bakare Yewande Anotu,EDUC2402031,Computer Science,200,75
2,16,Oniburoe Shinaayomi Emmanuel,EDUC2402088,Computer Science,200,80
2,17,Adebara Sodiq Ayoola,EDUC2402081,Computer Science,200,70
3,1,Adewumi Abdul Malik Anuoluwapo,EDUC2402067,Computer Science,200,70
3,2,Oganwa Emmanuel,EDUC2402090,Computer Science,200,
3,3,Bankole Demilade Emmanuel,EDUC2402089,Computer Science,200,75
3,4,Oyebamiji Oluwaseun Olawale,EDUC250202002,Computer Science,200,70
3,5,Babatunde Emmanuel Ayobami,EDUC2402138,Computer Science,200,70
3,6,Adeniyi Abiodun Peter,EDUC2402008,Computer Science,200,70
3,7,Nwanonyuo Emmanuel Chiampkam,EDUC2402097,Computer Science,200,75
3,8,Gbadamosi Sikiru Ayobami,EDUC2402007,Computer Science,200,65
3,9,Amadi Henry Chibuike,EDUC2402035,Computer Science,200,65
3,10,Babalola Habeeb Olatunji,EDUC2402100,Computer Science,200,70
3,11,Saliu Rasheed Abiodun,EDUC2402112,Computer Science,200,70
3,12,Aladekoin David Adewumi,EDUC250202009,Computer Science,200,75
3,13,Friday Shadrach Osas,EDUC2402082,Computer Science,200,
3,14,Kusimo Samuel Adeoluwa,EDUC2402080,Computer Science,200,70
3,15,Amosun Samuel Oluwole,EDUC2402106,Computer Science,200,
3,16,Aladetan Thompson Olamilekan,EDUC250202016,Computer Science,200,75
4,1,Ogunbamowo Oluwabukola Elizabeth,EDUC2402110,Computer Science,200,70
4,2,Adenekan Kehinde Ayomide,EDUC2402121,Computer Science,200,70
4,3,Victor Oladeji Olawale,EDUC2402084,Computer Science,200,70
4,4,Shodipo Abdulmuiz Adeniyi,EDUC2402091,Computer Science,200,
4,5,Folorunsho Ibukun,EDUC2402086,Computer Science,200,70
4,6,Yunus Shukurat Opeyemi,EDUC2402137,Computer Science,200,70
4,7,Falola Abidemi Zainab,EDUC2402073,Computer Science,200,85
4,8,Olorunwa Sherifdeen Olamilekan,EDUC2402071,Computer Science,200,70
4,9,Lulu Sunday Adura,EDUC2402135,Computer Science,200,75
4,10,Ogede Mathias Egbojah,EDUC2402113,Computer Science,200,
4,11,Nosiru Mustapha Ayomide,EDUC2402104,Computer Science,200,65
4,12,Yinusa Ayomide Fuhad,EDUC2402130,Computer Science,200,70
4,13,Ikena Emoshoswe Temitope,EDUC2402038,Computer Science,200,70
4,14,Otolonrin Joel Odunayo,EDUC2402049,Computer Science,200,70
4,15,Shoromi Bolaji Olamide,EDUC2402015,Computer Science,200,75
4,16,Aranju Raphael Oluwaseun,EDUC2402023,Computer Science,200,
4,17,Onafuwa Helen Abiodun,EDUC250202008,Computer Science,200,80
5,1,Wisdom Ayomide Habeeb,EDUC2502022017,Computer Science,200,
5,2,Rufai Samuel Oluwaseyi,EDUC2402062,Computer Science,200,70
5,3,Dosunmu Kehinde Samson,EDUC2402132,Computer Science,200,75
5,4,Olanite Oluwasunmibare,EDUC2402061,Computer Science,200,80
5,5,Olanite Adegboyega,EDUC2402117,Computer Science,200,
5,6,Adegoju Aderinsola Samuel,EDUC2402004,Computer Science,200,90
5,7,Adelani Johnson Adeyinka,EDUC2402054,Computer Science,200,
5,8,Dosunmu Taiwo Samuel,EDUC2402131,Computer Science,200,65
5,9,Babkole Opeyemi Samuel,EDUC2402099,Computer Science,200,
5,10,Haruna Muiz Ayomipo,EDUC2402011,Computer Science,200,
5,11,Amos Isreal,EDUC2402051,Computer Science,200,70
5,12,Alani Victor Oluwatimilehin,EDUC2402133,Computer Science,200,
5,13,Alani Victor Oluwatimilehin,EDUC2402133,Computer Science,200,65
5,14,Ajibawo Muibat Ifeoluwa,EDUC2402003,Computer Science,200,65
5,15,Adegoke Rodiat Omowumi,EDUC2402069,Computer Science,200,70
5,16,Akiode Stephen Adebayo,EDUC2402103,Computer Science,200,
5,17,Seyi David Akpassonou,EDUC250202005,Computer Science,200,
5,18,Oreniyi Ezekiel Olamide,EDUC2402074,Computer Science,200,
6,1,Adedayo Rokeeeb Olamilekan,EDUC2402127,Computer Science,200,
6,2,Okogwu Stephen Uche,EDUC2402005,Computer Science,200,
6,3,Adesanya Imisioluwa Oreoluwa,EDUC2402095,Computer Science,200,
6,4,Toogun John Blessing,EDUC250202011,Computer Science,200,
6,5,Abayomi Bukola Favour,EDUC2402068,Computer Science,200,
6,6,Dairo Precious Eniola,EDUC250202014,Computer Science,200,
6,7,Ajayi Emmanuel Mayokun,EDUC2402101,Computer Science,200,
6,8,Olasehinde Ayomide Damilare,EDUC2402102,Computer Science,200,
6,9,Babatunde Ilyas Olanrewaju,Educ2402009,Computer Science,200,
6,10,Babkole Opeyemi Samuel,Educ2402099,Computer Science,200,`;
})();
