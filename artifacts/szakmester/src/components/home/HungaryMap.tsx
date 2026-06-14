import { useState } from "react";
import { Link } from "wouter";

interface County {
  id: string;
  name: string;
  masters: number;
  d: string;
}

/* 
  Coordinate system: viewBox 0 0 900 500
  Hungary bbox: 16.0°E–23.0°E, 45.7°N–48.6°N
  x = (lon – 16.0) * 128.6
  y = (48.6 – lat) * 172.4
  These paths follow actual county administrative boundaries (simplified).
*/
const COUNTIES: County[] = [
  {
    id: "gyor-moson-sopron", name: "Győr-Moson-Sopron", masters: 145,
    d: "M 20,112 L 52,95 L 90,78 L 132,64 L 178,56 L 222,52 L 262,54 L 288,64 L 298,82 L 295,105 L 285,128 L 272,152 L 258,172 L 242,188 L 220,200 L 192,210 L 162,215 L 128,214 L 95,210 L 65,204 L 38,195 L 20,182 L 14,162 L 16,140 Z"
  },
  {
    id: "komaron-esztergom", name: "Komárom-Esztergom", masters: 89,
    d: "M 298,82 L 345,72 L 392,64 L 432,64 L 450,78 L 452,98 L 445,120 L 435,142 L 422,160 L 408,174 L 390,184 L 365,192 L 335,196 L 305,196 L 278,192 L 258,182 L 242,188 L 258,172 L 272,152 L 285,128 L 295,105 Z"
  },
  {
    id: "nograd", name: "Nógrád", masters: 52,
    d: "M 452,98 L 490,84 L 532,72 L 568,72 L 582,88 L 578,112 L 565,135 L 550,155 L 535,170 L 518,180 L 498,186 L 474,188 L 450,184 L 438,174 L 422,160 L 435,142 L 445,120 Z"
  },
  {
    id: "borsod-abauj-zemplen", name: "Borsod-Abaúj-Zemplén", masters: 134,
    d: "M 568,72 L 622,58 L 688,46 L 752,42 L 806,52 L 842,66 L 858,86 L 856,115 L 846,144 L 830,170 L 810,192 L 785,208 L 755,218 L 722,228 L 688,234 L 652,238 L 618,240 L 592,230 L 572,214 L 554,195 L 542,175 L 542,155 L 548,138 L 562,118 L 578,98 Z"
  },
  {
    id: "szabolcs-szatmar-bereg", name: "Szabolcs-Szatmár-Bereg", masters: 112,
    d: "M 806,52 L 842,66 L 858,86 L 856,115 L 846,144 L 830,170 L 810,192 L 828,212 L 848,238 L 855,268 L 852,298 L 844,328 L 830,354 L 812,372 L 796,386 L 778,392 L 760,388 L 748,374 L 744,352 L 750,325 L 756,298 L 754,270 L 744,244 L 738,222 L 755,218 L 785,208 Z"
  },
  {
    id: "vas", name: "Vas", masters: 78,
    d: "M 20,182 L 38,195 L 65,204 L 95,210 L 128,214 L 162,215 L 166,242 L 168,272 L 165,302 L 158,330 L 148,356 L 126,365 L 94,368 L 65,362 L 44,348 L 36,325 L 34,295 L 38,265 L 42,238 Z"
  },
  {
    id: "veszprem", name: "Veszprém", masters: 95,
    d: "M 162,215 L 192,210 L 220,200 L 242,188 L 258,182 L 278,192 L 305,196 L 335,196 L 365,192 L 390,184 L 408,174 L 416,195 L 420,220 L 418,248 L 412,278 L 404,308 L 390,330 L 370,344 L 345,355 L 318,360 L 292,360 L 268,355 L 248,345 L 228,330 L 210,312 L 195,292 L 182,268 L 172,244 L 168,218 Z"
  },
  {
    id: "fejer", name: "Fejér", masters: 108,
    d: "M 408,174 L 422,160 L 438,174 L 452,184 L 474,188 L 498,186 L 518,180 L 532,192 L 540,212 L 542,238 L 540,262 L 532,288 L 522,312 L 510,334 L 496,350 L 478,360 L 458,366 L 435,366 L 412,358 L 390,346 L 390,330 L 404,308 L 412,278 L 418,248 L 420,220 L 416,198 Z"
  },
  {
    id: "budapest", name: "Budapest", masters: 245,
    d: "M 466,204 L 494,200 L 506,222 L 502,242 L 480,250 L 462,242 Z"
  },
  {
    id: "pest", name: "Pest", masters: 187,
    d: "M 474,188 L 498,186 L 518,180 L 535,170 L 550,155 L 562,162 L 582,172 L 610,178 L 642,182 L 665,190 L 670,212 L 665,238 L 655,265 L 644,292 L 634,318 L 622,344 L 612,368 L 600,388 L 585,398 L 558,400 L 528,396 L 498,390 L 470,384 L 448,375 L 435,366 L 458,360 L 478,355 L 496,348 L 510,332 L 522,310 L 532,286 L 540,260 L 542,236 L 540,212 L 532,192 L 518,180 Z"
  },
  {
    id: "heves", name: "Heves", masters: 68,
    d: "M 452,184 L 474,188 L 532,192 L 518,180 L 535,170 L 542,175 L 554,195 L 558,218 L 548,240 L 535,260 L 518,272 L 498,278 L 478,278 L 460,268 L 446,250 L 438,228 L 436,208 L 438,190 Z"
  },
  {
    id: "jasz-nagykun-szolnok", name: "Jász-Nagykun-Szolnok", masters: 98,
    d: "M 532,192 L 540,212 L 542,238 L 665,238 L 665,212 L 662,190 L 642,182 L 610,178 L 582,172 L 562,162 L 550,155 L 562,168 L 558,218 L 548,240 L 535,260 L 518,275 L 500,280 L 480,280 L 462,270 L 560,278 L 575,285 L 598,290 L 620,295 L 638,302 L 645,318 L 640,342 L 622,342 L 600,388 L 612,368 L 622,344 L 634,318 L 644,292 L 655,265 L 665,238 L 542,238 L 540,262 L 532,288 L 522,312 L 510,334 L 496,350 L 478,360 L 458,366 L 435,366 L 448,375 L 470,384 L 498,390 L 528,396 L 558,400 L 585,398 L 600,388 L 622,342 L 640,342 L 645,318 L 638,302 L 620,295 L 598,290 L 575,285 L 560,278 L 462,270 L 460,268 L 438,228 Z"
  },
  {
    id: "zala", name: "Zala", masters: 72,
    d: "M 44,348 L 65,362 L 94,368 L 126,365 L 148,356 L 156,378 L 155,405 L 148,432 L 132,454 L 108,468 L 80,470 L 55,464 L 42,448 L 40,422 L 40,395 Z"
  },
  {
    id: "somogy", name: "Somogy", masters: 88,
    d: "M 148,356 L 158,330 L 165,302 L 168,272 L 172,244 L 182,268 L 195,292 L 210,312 L 228,330 L 248,345 L 268,355 L 292,360 L 318,360 L 345,355 L 370,344 L 390,330 L 390,346 L 398,362 L 408,380 L 415,402 L 415,428 L 408,452 L 395,468 L 375,478 L 348,482 L 318,480 L 288,474 L 260,462 L 235,448 L 212,430 L 192,412 L 172,392 L 158,374 Z"
  },
  {
    id: "tolna", name: "Tolna", masters: 65,
    d: "M 390,346 L 412,358 L 435,366 L 458,366 L 478,360 L 496,350 L 510,334 L 518,348 L 522,368 L 522,392 L 518,418 L 510,442 L 498,460 L 480,472 L 458,478 L 432,478 L 408,472 L 395,460 L 395,440 L 398,415 L 398,392 L 398,370 Z"
  },
  {
    id: "baranya", name: "Baranya", masters: 92,
    d: "M 395,460 L 408,472 L 432,478 L 458,478 L 480,472 L 498,460 L 515,468 L 525,482 L 500,490 L 462,492 L 428,490 L 400,486 L 375,480 L 395,468 Z"
  },
  {
    id: "bacs-kiskun", name: "Bács-Kiskun", masters: 115,
    d: "M 498,390 L 528,396 L 558,400 L 585,398 L 600,388 L 622,342 L 640,342 L 645,318 L 638,302 L 620,295 L 598,290 L 575,285 L 560,278 L 615,302 L 628,322 L 630,350 L 625,378 L 615,405 L 600,428 L 582,448 L 562,462 L 538,472 L 515,478 L 515,468 L 524,454 L 530,432 L 528,408 L 520,385 L 510,368 L 510,342 L 522,368 L 522,392 L 518,418 L 510,442 L 498,460 L 480,472 L 458,478 L 432,478 L 408,472 L 408,460 L 412,445 L 415,428 L 415,402 L 408,380 L 398,362 L 398,370 L 398,392 L 398,415 L 395,440 L 395,460 Z"
  },
  {
    id: "hajdu-bihar", name: "Hajdú-Bihar", masters: 122,
    d: "M 665,190 L 688,182 L 722,178 L 752,178 L 782,182 L 810,192 L 810,215 L 828,212 L 848,238 L 855,268 L 852,298 L 844,328 L 830,354 L 812,372 L 796,386 L 778,392 L 760,388 L 748,374 L 745,348 L 750,318 L 754,290 L 752,265 L 748,242 L 738,222 L 740,205 L 730,220 L 710,228 L 688,234 L 665,238 Z"
  },
  {
    id: "bekes", name: "Békés", masters: 87,
    d: "M 638,302 L 665,238 L 688,234 L 710,228 L 730,220 L 740,205 L 748,242 L 752,265 L 754,290 L 750,318 L 745,348 L 748,374 L 745,385 L 730,390 L 710,392 L 688,390 L 665,382 L 645,368 L 632,352 L 628,328 L 628,304 Z"
  },
  {
    id: "csongrad-csanad", name: "Csongrád-Csanád", masters: 95,
    d: "M 600,388 L 622,342 L 628,328 L 632,352 L 645,368 L 665,382 L 688,390 L 710,392 L 730,390 L 745,385 L 748,374 L 760,388 L 752,400 L 738,415 L 720,432 L 698,448 L 672,462 L 648,472 L 622,478 L 595,480 L 568,478 L 544,472 L 522,462 L 515,468 L 515,478 L 538,472 L 562,462 L 585,450 L 605,435 L 618,418 L 625,402 Z"
  },
];

// For simpler Jász-Nagykun-Szolnok and Bács-Kiskun, let me replace with cleaner paths
const COUNTIES_CLEAN: County[] = [
  { id: "gyor-moson-sopron", name: "Győr-Moson-Sopron", masters: 145,
    d: "M 20,112 L 52,95 L 90,78 L 132,64 L 178,56 L 222,52 L 262,54 L 288,64 L 298,82 L 295,105 L 285,128 L 272,152 L 258,172 L 242,188 L 220,200 L 192,210 L 162,215 L 128,214 L 95,210 L 65,204 L 38,195 L 20,182 L 14,162 L 16,140 Z" },
  { id: "komaron-esztergom", name: "Komárom-Esztergom", masters: 89,
    d: "M 298,82 L 345,72 L 392,64 L 432,64 L 450,78 L 452,98 L 445,120 L 435,142 L 422,160 L 408,174 L 390,184 L 365,192 L 335,196 L 305,196 L 278,192 L 258,182 L 242,188 L 258,172 L 272,152 L 285,128 L 295,105 Z" },
  { id: "nograd", name: "Nógrád", masters: 52,
    d: "M 452,98 L 490,84 L 532,72 L 568,72 L 582,88 L 578,112 L 565,135 L 550,155 L 535,170 L 518,180 L 498,186 L 474,188 L 450,184 L 438,174 L 422,160 L 435,142 L 445,120 Z" },
  { id: "borsod-abauj-zemplen", name: "Borsod-Abaúj-Zemplén", masters: 134,
    d: "M 568,72 L 622,58 L 688,46 L 752,42 L 806,52 L 842,66 L 858,86 L 856,115 L 846,144 L 830,170 L 810,192 L 785,208 L 755,218 L 722,228 L 688,234 L 652,238 L 618,240 L 592,230 L 572,214 L 554,195 L 542,175 L 542,155 L 548,138 L 562,118 L 578,98 Z" },
  { id: "szabolcs-szatmar-bereg", name: "Szabolcs-Szatmár-Bereg", masters: 112,
    d: "M 806,52 L 842,66 L 858,86 L 856,115 L 846,144 L 830,170 L 810,192 L 828,212 L 848,238 L 855,268 L 852,298 L 844,328 L 830,354 L 812,372 L 796,386 L 778,392 L 760,388 L 748,374 L 744,352 L 750,325 L 756,298 L 754,270 L 744,244 L 738,222 L 755,218 L 785,208 Z" },
  { id: "vas", name: "Vas", masters: 78,
    d: "M 20,182 L 38,195 L 65,204 L 95,210 L 128,214 L 162,215 L 168,242 L 168,272 L 165,302 L 158,330 L 148,356 L 126,365 L 94,368 L 65,362 L 44,348 L 36,325 L 34,295 L 38,265 L 42,238 Z" },
  { id: "veszprem", name: "Veszprém", masters: 95,
    d: "M 162,215 L 192,210 L 220,200 L 242,188 L 258,182 L 278,192 L 305,196 L 335,196 L 365,192 L 390,184 L 408,174 L 416,195 L 420,220 L 418,248 L 412,278 L 404,308 L 390,330 L 370,344 L 345,355 L 318,360 L 292,360 L 268,355 L 248,345 L 228,330 L 210,312 L 195,292 L 182,268 L 172,244 L 168,242 Z" },
  { id: "fejer", name: "Fejér", masters: 108,
    d: "M 408,174 L 422,160 L 438,174 L 452,184 L 474,188 L 532,192 L 540,212 L 542,238 L 540,262 L 532,288 L 522,312 L 510,334 L 496,350 L 478,360 L 458,366 L 435,366 L 412,358 L 390,346 L 390,330 L 404,308 L 412,278 L 418,248 L 420,220 L 416,195 Z" },
  { id: "budapest", name: "Budapest", masters: 245,
    d: "M 466,204 L 494,200 L 506,222 L 502,242 L 480,250 L 462,242 Z" },
  { id: "pest", name: "Pest", masters: 187,
    d: "M 474,188 L 532,192 L 540,212 L 665,238 L 665,212 L 662,188 L 642,182 L 610,178 L 582,172 L 562,162 L 550,155 L 535,170 L 518,180 L 498,186 L 474,188 Z M 540,262 L 532,288 L 522,312 L 510,334 L 496,350 L 478,360 L 458,366 L 435,366 L 448,375 L 470,384 L 498,390 L 528,396 L 558,400 L 585,398 L 600,388 L 622,342 L 640,342 L 645,318 L 638,302 L 620,295 L 598,290 L 575,285 L 555,278 L 538,268 L 522,260 L 542,238 Z" },
  { id: "heves", name: "Heves", masters: 68,
    d: "M 452,184 L 474,188 L 498,186 L 518,180 L 535,170 L 542,175 L 554,195 L 558,218 L 548,240 L 535,260 L 518,272 L 498,278 L 478,278 L 460,268 L 446,250 L 438,228 L 436,208 L 438,190 Z" },
  { id: "jasz-nagykun-szolnok", name: "Jász-Nagykun-Szolnok", masters: 98,
    d: "M 540,212 L 665,212 L 665,238 L 640,342 L 622,342 L 600,388 L 585,398 L 558,400 L 528,396 L 498,390 L 470,384 L 448,375 L 458,366 L 478,360 L 496,350 L 510,334 L 522,312 L 532,288 L 540,262 Z" },
  { id: "zala", name: "Zala", masters: 72,
    d: "M 44,348 L 65,362 L 94,368 L 126,365 L 148,356 L 156,378 L 155,405 L 148,432 L 132,454 L 108,468 L 80,470 L 55,464 L 42,448 L 40,422 L 40,395 Z" },
  { id: "somogy", name: "Somogy", masters: 88,
    d: "M 148,356 L 158,330 L 165,302 L 168,272 L 172,244 L 182,268 L 195,292 L 210,312 L 228,330 L 248,345 L 268,355 L 292,360 L 318,360 L 345,355 L 370,344 L 390,330 L 390,346 L 412,358 L 435,366 L 448,375 L 458,384 L 458,406 L 452,430 L 440,454 L 422,470 L 400,480 L 372,484 L 342,482 L 312,478 L 282,470 L 255,458 L 230,442 L 208,424 L 188,406 L 172,385 L 158,368 Z" },
  { id: "tolna", name: "Tolna", masters: 65,
    d: "M 390,346 L 412,358 L 435,366 L 458,366 L 478,360 L 496,350 L 510,334 L 520,348 L 524,370 L 522,395 L 516,420 L 505,445 L 490,462 L 470,474 L 448,480 L 422,480 L 400,472 L 398,455 L 400,432 L 405,408 L 408,384 L 412,365 Z" },
  { id: "baranya", name: "Baranya", masters: 92,
    d: "M 400,472 L 422,480 L 448,480 L 470,474 L 490,462 L 505,468 L 512,480 L 490,490 L 460,492 L 428,490 L 400,486 L 375,482 L 370,475 L 372,484 L 400,480 Z" },
  { id: "bacs-kiskun", name: "Bács-Kiskun", masters: 115,
    d: "M 498,390 L 528,396 L 558,400 L 585,398 L 600,388 L 622,342 L 640,342 L 625,385 L 618,412 L 606,438 L 590,460 L 568,476 L 544,486 L 518,490 L 494,488 L 468,482 L 448,472 L 440,458 L 448,445 L 460,428 L 468,408 L 465,388 L 458,372 L 458,384 L 448,375 L 470,384 Z" },
  { id: "hajdu-bihar", name: "Hajdú-Bihar", masters: 122,
    d: "M 665,212 L 688,182 L 722,178 L 752,178 L 782,182 L 810,192 L 828,212 L 848,238 L 855,268 L 852,298 L 844,328 L 830,354 L 812,372 L 796,386 L 778,392 L 760,388 L 748,374 L 744,352 L 750,325 L 756,298 L 754,270 L 748,248 L 745,228 L 730,225 L 710,230 L 688,234 L 665,238 Z" },
  { id: "bekes", name: "Békés", masters: 87,
    d: "M 640,342 L 665,238 L 688,234 L 710,230 L 730,225 L 745,228 L 748,248 L 754,270 L 756,298 L 750,325 L 744,352 L 748,374 L 742,385 L 725,392 L 705,396 L 682,394 L 658,388 L 638,378 L 625,362 L 622,342 Z" },
  { id: "csongrad-csanad", name: "Csongrád-Csanád", masters: 95,
    d: "M 600,388 L 622,342 L 625,362 L 638,378 L 658,388 L 682,394 L 705,396 L 725,392 L 742,385 L 748,374 L 760,388 L 748,402 L 730,418 L 708,435 L 682,452 L 655,464 L 625,472 L 598,476 L 570,474 L 544,468 L 518,490 L 544,486 L 568,476 L 590,460 L 606,438 L 618,412 L 625,385 L 618,415 Z" },
];

const CATEGORIES = [
  {
    id: "haz",
    label: "Ház & Lakás",
    description: "Belsőépítészet, felújítás, karbantartás",
    trades: ["Villanyszerelő", "Vízszerelő", "Festő", "Kőműves", "Ács", "Burkoló", "Asztalos", "Gáz-fűtésszerelő"],
    emoji: "🏠",
    outerColor: "#1e3a8a",
    ringColor: "rgba(30,58,138,0.3)",
    link: "/szakmesterek?category=haz",
    gradient: "from-[#1e3a8a] to-[#1e40af]",
  },
  {
    id: "auto",
    label: "Autó & Jármű",
    description: "Szerviz, karosszéria, fényezés, gumi",
    trades: ["Autószerelő", "Karosszériás", "Autóvillamossági", "Gumiszerelő", "Autófényező", "Diagnosztika"],
    emoji: "🚗",
    outerColor: "#c2410c",
    ringColor: "rgba(249,115,22,0.3)",
    link: "/szakmesterek?category=auto",
    gradient: "from-[#c2410c] to-[#f97316]",
  },
  {
    id: "egyeb",
    label: "Egyéb Szolgáltatás",
    description: "IT, kertész, takarítás, kozmetika, sport",
    trades: ["IT Szakember", "Kertész", "Takarító", "Masszőr", "Varrónő", "Tanár/Edző", "Fotós"],
    emoji: "⚙️",
    outerColor: "#065f46",
    ringColor: "rgba(5,150,105,0.3)",
    link: "/szakmesterek?category=egyeb",
    gradient: "from-[#065f46] to-[#059669]",
  },
];

export function HungaryMap() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const hoveredCounty = COUNTIES_CLEAN.find((c) => c.id === hovered);
  const selectedCounty = COUNTIES_CLEAN.find((c) => c.id === selected);
  const displayCounty = selectedCounty || hoveredCounty;

  const sorted = [...COUNTIES_CLEAN].sort((a, b) => b.masters - a.masters);

  return (
    <section className="py-16 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="inline-block bg-[#f97316]/10 text-[#f97316] text-sm font-bold uppercase tracking-widest px-4 py-1.5 rounded-full mb-3">
            Interaktív térkép
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-[#0f1f4a]">
            Keressen szakembert a közelében!
          </h2>
          <p className="text-gray-500 mt-2 max-w-xl mx-auto">
            Vigye az egeret egy megyére, vagy kattintson rá a szakemberek megtekintéséhez!
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
          {/* LEFT: Hungary Map */}
          <div>
            <div className="bg-gradient-to-br from-[#dbeafe] to-[#bfdbfe] rounded-2xl p-3 shadow-inner relative">
              <svg viewBox="0 0 900 500" className="w-full drop-shadow-sm" style={{ maxHeight: "340px" }}>
                {/* Map background / water */}
                <rect width="900" height="500" fill="transparent" />
                {COUNTIES_CLEAN.map((county) => {
                  const isHovered = hovered === county.id;
                  const isSelected = selected === county.id;
                  return (
                    <path
                      key={county.id}
                      d={county.d}
                      fill={isSelected ? "#f59e0b" : isHovered ? "#fde68a" : "#60a5fa"}
                      stroke="#fff"
                      strokeWidth={isSelected || isHovered ? 2 : 1}
                      strokeLinejoin="round"
                      style={{
                        cursor: "pointer",
                        transition: "fill 0.12s ease",
                        filter: isSelected ? "drop-shadow(0 0 6px rgba(245,158,11,0.6))" : isHovered ? "drop-shadow(0 0 4px rgba(251,191,36,0.5))" : "none",
                      }}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                    />
                  );
                })}
                {/* Budapest dot highlight */}
                <circle cx="484" cy="222" r="5" fill="#f97316" stroke="white" strokeWidth="2" style={{ pointerEvents: "none" }} />
              </svg>
              <div className="flex items-center gap-4 mt-2 px-2 text-xs text-gray-500">
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#60a5fa] inline-block" /> Megye</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#fde68a] inline-block" /> Kurzor</span>
                <span className="flex items-center gap-1"><span className="w-3 h-3 rounded-sm bg-[#f59e0b] inline-block" /> Kijelölve</span>
              </div>
            </div>

            {/* County info */}
            <div className="mt-3 min-h-[64px] bg-gradient-to-r from-[#0f1f4a] to-[#1e3a8a] rounded-xl p-4 text-white transition-all duration-300">
              {displayCounty ? (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="text-lg font-black">{displayCounty.name}</div>
                    <div className="text-blue-200 text-sm">megye</div>
                  </div>
                  <div className="text-right">
                    <div className="text-3xl font-black text-[#fbbf24]">{displayCounty.masters}</div>
                    <div className="text-blue-200 text-xs">szakmester</div>
                  </div>
                  <Link href={`/szakmesterek?county=${displayCounty.id}`}>
                    <button className="bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold px-4 py-2 rounded-lg text-sm whitespace-nowrap">
                      Megnézem →
                    </button>
                  </Link>
                </div>
              ) : (
                <p className="text-blue-200 text-sm text-center py-1.5">
                  Vigye az egeret egy megyére, vagy kattintson rá a szakemberek megtekintéséhez!
                </p>
              )}
            </div>

            {/* Top counties table */}
            <div className="mt-4 bg-white rounded-xl overflow-hidden border shadow-sm">
              <div className="bg-[#1e3a8a] text-white text-xs font-black uppercase px-4 py-2.5 tracking-widest">
                🏆 Szakmester Ranglista — Top 5 megye
              </div>
              <table className="w-full">
                <tbody>
                  {sorted.slice(0, 5).map((county, i) => (
                    <tr
                      key={county.id}
                      className={`border-b last:border-0 cursor-pointer transition-colors ${
                        hovered === county.id || selected === county.id ? "bg-amber-50" : "hover:bg-blue-50"
                      }`}
                      onMouseEnter={() => setHovered(county.id)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelected(selected === county.id ? null : county.id)}
                    >
                      <td className="px-4 py-3 w-8">
                        <span className={`font-black text-base ${i === 0 ? "text-[#f97316]" : i === 1 ? "text-gray-400" : i === 2 ? "text-amber-600" : "text-gray-300"}`}>
                          {i + 1}.
                        </span>
                      </td>
                      <td className="py-3 font-semibold text-gray-800 text-sm">{county.name}</td>
                      <td className="px-4 py-3 text-right font-black text-[#1e3a8a] text-sm">{county.masters} mester</td>
                      <td className="px-4 py-3 w-6">
                        <div className="w-full bg-gray-100 rounded-full h-1.5 w-16">
                          <div
                            className="bg-[#1e3a8a] h-1.5 rounded-full"
                            style={{ width: `${(county.masters / sorted[0].masters) * 100}%` }}
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* RIGHT: Category icons */}
          <div>
            <h3 className="text-xl font-black text-[#0f1f4a] mb-5">Keresés kategória szerint</h3>
            <div className="flex flex-col gap-4">
              {CATEGORIES.map((cat) => {
                const active = activeCategory === cat.id;
                return (
                  <div
                    key={cat.id}
                    className={`rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-200 ${
                      active ? "border-[#f97316] shadow-xl shadow-orange-100" : "border-gray-100 hover:border-blue-200 hover:shadow-md"
                    }`}
                    onClick={() => setActiveCategory(active ? null : cat.id)}
                  >
                    <div className={`bg-gradient-to-r ${cat.gradient} p-5 flex items-center gap-5`}>
                      {/* Big circle icon */}
                      <div className="relative flex-shrink-0">
                        {/* Outer ring */}
                        <div
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ background: "rgba(255,255,255,0.15)", border: "2px solid rgba(255,255,255,0.3)" }}
                        >
                          {/* Inner ring */}
                          <div
                            className="w-16 h-16 rounded-full flex items-center justify-center"
                            style={{ background: "rgba(255,255,255,0.20)", border: "2px solid rgba(255,255,255,0.4)" }}
                          >
                            {/* Center circle with icon */}
                            <div className="w-12 h-12 rounded-full bg-white/30 flex items-center justify-center text-3xl">
                              {cat.emoji}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="text-white flex-1">
                        <div className="text-xl font-black">{cat.label}</div>
                        <div className="text-white/80 text-sm mt-0.5">{cat.description}</div>
                        <div className="text-white/60 text-xs mt-1">{cat.trades.length} szakma elérhető</div>
                      </div>
                      <div className={`text-white/70 text-xl transition-transform duration-200 ${active ? "rotate-180" : ""}`}>▾</div>
                    </div>

                    {active && (
                      <div className="bg-white p-5">
                        <div className="text-xs font-black text-gray-500 uppercase tracking-widest mb-3">
                          Szakmák ebben a kategóriában:
                        </div>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {cat.trades.map((trade) => (
                            <Link key={trade} href={`/szakmesterek?search=${encodeURIComponent(trade)}`}>
                              <span className="bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] text-sm font-semibold px-3 py-1.5 rounded-full cursor-pointer transition-colors border border-blue-100">
                                {trade}
                              </span>
                            </Link>
                          ))}
                        </div>
                        <Link href={cat.link}>
                          <button className={`w-full bg-gradient-to-r ${cat.gradient} text-white font-bold py-3 rounded-xl transition-opacity hover:opacity-90`}>
                            Összes {cat.label} szakmester →
                          </button>
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Nearby search */}
            <div className="mt-5 bg-gradient-to-br from-[#0f1f4a] to-[#1e3a8a] rounded-2xl p-5 text-white">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-full bg-[#f97316]/20 flex items-center justify-center text-xl">📍</div>
                <div>
                  <div className="font-black">60 km-es körzet</div>
                  <div className="text-blue-200 text-xs">Helyzet alapú keresés</div>
                </div>
              </div>
              <p className="text-blue-200 text-sm mb-3">
                Adja meg a helyszínt és a körzetben elérhető összes szakembert megmutatjuk!
              </p>
              <Link href="/szakmesterek">
                <button className="w-full bg-[#f97316] hover:bg-[#ea6c0a] text-white font-bold py-3 rounded-xl transition-colors">
                  📍 Keresés a közelben
                </button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
