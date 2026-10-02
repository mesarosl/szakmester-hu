import { useState } from "react";
import { PLATFORM_COUNTRIES, PlatformCountry } from "@/lib/europe-countries";

// These routes are country-market pages in this artifact, independent of
// whether account registration or public submissions are currently enabled.
export const LOCAL_MARKET_PATHS: Readonly<Record<string, string>> = {
  si: "/slovenija",
  hr: "/hrvatska",
  rs: "/srbija",
  ba: "/bosna",
  me: "/crna-gora",
  mk: "/makedonija",
};

// Static pre-projected SVG paths — Mercator center=[15,52] scale=560 viewBox=700×520
// Generated from world-atlas@2 countries-110m.json — zero CDN/runtime dependency
const COUNTRIES: { code:string; isPlatform:boolean; d:string }[] = [
  { code: "no", isPlatform: false, d: `M 490.7 -91.2 L 482.9 -88.7 L 482.9 -88.7 M 454.5 -89.4 L 445.1 -77.4 L 434.7 -83.9 L 421.9 -82.6 L 411.0 -97.0 L 405.2 -89.8 L 405.2 -89.8 L 399.1 -88.7 L 397.7 -70.9 L 379.3 -75.2 L 376.7 -60.5 L 367.3 -60.6 L 360.8 -42.2 L 351.1 -14.8 L 335.9 18.4 L 339.4 26.1 L 336.0 35.1 L 326.4 34.7 L 320.0 55.3 L 320.6 83.3 L 326.8 93.8 L 323.6 117.2 L 315.5 130.5 L 311.2 141.5 L 311.2 141.5 L 304.6 129.8 L 285.3 151.7 L 272.3 156.1 L 258.8 146.6 L 255.3 126.1 L 252.2 79.8 L 261.2 66.3 L 287.0 48.2 L 306.3 25.2 L 324.2 -7.3 L 347.7 -55.3 L 364.0 -75.1 Z` },
  { code: "fr", isPlatform: false, d: `M 263.9 299.2 L 268.5 303.1 L 282.5 305.9 L 277.6 316.0 L 276.4 326.4 L 276.4 326.4 L 273.7 328.9 L 269.2 327.5 L 269.6 331.2 L 262.4 339.3 L 262.2 345.7 L 266.9 343.5 L 270.3 349.7 L 270.3 349.7 L 269.9 353.6 L 272.8 358.9 L 269.3 363.1 L 271.9 373.7 L 277.2 375.5 L 276.1 381.3 L 276.1 381.3 L 267.2 388.9 L 247.9 385.3 L 233.7 389.7 L 232.6 397.7 L 232.6 397.7 L 221.2 399.4 L 210.2 393.4 L 206.7 396.3 L 188.7 390.2 L 184.8 385.0 L 184.8 385.0 L 189.9 376.9 L 191.7 349.3 L 181.6 334.4 L 174.4 327.1 L 159.5 321.5 L 158.5 310.8 L 171.2 307.6 L 187.6 311.4 L 184.5 294.5 L 193.7 300.9 L 216.5 289.1 L 219.4 276.5 L 228.0 273.4 L 228.0 273.4 L 229.4 278.8 L 233.9 279.1 L 238.5 285.3 L 245.3 292.5 L 250.3 291.3 L 258.9 298.2 L 258.9 298.2 L 261.0 299.5 L 263.9 299.2 Z M 288.9 395.6 L 295.2 390.5 L 296.8 401.9 L 293.6 412.0 L 289.2 409.4 L 286.9 400.5 L 288.9 395.6 Z` },
  { code: "se", isPlatform: false, d: `M 311.2 141.5 L 315.5 130.5 L 323.6 117.2 L 326.8 93.8 L 320.6 83.3 L 320.0 55.3 L 326.4 34.7 L 336.0 35.1 L 339.4 26.1 L 335.9 18.4 L 351.1 -14.8 L 360.8 -42.2 L 367.3 -60.6 L 376.7 -60.5 L 379.3 -75.2 L 397.7 -70.9 L 399.1 -88.7 L 405.2 -89.8 L 405.2 -89.8 L 418.2 -76.5 L 433.5 -58.5 L 433.7 -19.7 L 437.0 -10.3 L 437.0 -10.3 L 420.2 -3.5 L 410.7 12.9 L 412.2 26.8 L 396.7 44.8 L 377.8 63.4 L 370.7 92.8 L 377.7 107.0 L 387.0 118.0 L 378.0 139.7 L 367.9 144.1 L 364.1 175.0 L 358.6 191.6 L 346.8 189.9 L 341.2 203.7 L 329.9 204.5 L 326.8 188.0 L 318.6 167.7 L 311.2 141.5 Z` },
  { code: "by", isPlatform: false, d: `M 478.8 190.4 L 489.1 194.9 L 490.5 199.2 L 495.6 197.1 L 505.2 201.2 L 506.1 209.3 L 504.0 213.9 L 510.1 224.9 L 514.1 227.9 L 513.5 230.9 L 520.1 233.8 L 522.9 238.2 L 519.1 241.8 L 511.3 241.2 L 509.4 242.7 L 511.7 248.1 L 514.1 258.4 L 514.1 258.4 L 505.7 259.3 L 502.7 262.8 L 502.0 270.7 L 498.1 269.2 L 489.3 270.0 L 486.8 266.3 L 483.1 269.0 L 479.4 266.7 L 471.7 266.4 L 460.8 262.7 L 450.9 261.4 L 443.4 261.8 L 438.0 266.1 L 433.4 266.7 L 433.4 266.7 L 433.1 259.6 L 430.1 252.2 L 436.0 248.9 L 436.1 242.5 L 433.4 236.3 L 432.9 229.0 L 432.9 229.0 L 442.4 229.1 L 453.0 222.8 L 455.2 213.3 L 463.3 207.8 L 462.3 200.1 L 462.3 200.1 L 468.3 197.2 L 478.8 190.4 Z` },
  { code: "ua", isPlatform: false, d: `M 514.1 258.4 L 517.7 259.0 L 520.2 255.4 L 523.1 256.2 L 533.3 254.7 L 539.5 263.7 L 537.1 266.9 L 537.9 271.7 L 545.7 272.5 L 549.2 279.2 L 549.0 282.2 L 561.4 287.6 L 568.9 285.2 L 574.9 292.3 L 580.6 292.2 L 595.0 297.1 L 595.1 301.5 L 591.2 309.3 L 593.3 317.5 L 591.8 322.4 L 582.3 323.4 L 577.3 327.5 L 577.0 333.9 L 577.0 333.9 L 569.2 335.0 L 562.7 339.6 L 553.5 340.4 L 545.1 345.7 L 545.6 353.2 L 545.6 353.2 L 544.1 352.8 L 542.9 350.0 L 539.7 349.5 L 532.8 346.4 L 530.2 349.9 L 530.2 349.9 L 528.8 348.4 L 513.6 344.8 L 513.0 339.5 L 503.9 341.3 L 500.3 349.1 L 492.7 359.4 L 492.7 359.4 L 488.3 357.0 L 483.7 359.3 L 479.3 356.7 L 479.3 356.7 L 481.8 355.2 L 483.5 350.4 L 486.2 345.9 L 485.5 343.4 L 487.5 342.2 L 488.5 344.2 L 494.3 344.6 L 496.9 343.5 L 495.0 342.1 L 495.7 340.0 L 492.3 336.4 L 490.9 330.4 L 487.3 328.0 L 488.0 323.1 L 483.6 319.1 L 479.6 318.6 L 472.4 314.0 L 465.9 315.5 L 463.6 317.6 L 463.6 317.6 L 459.4 317.6 L 457.0 321.1 L 449.8 322.5 L 446.4 324.7 L 441.9 321.1 L 435.6 321.1 L 429.6 319.5 L 425.4 322.6 L 425.4 322.6 L 424.7 318.7 L 419.2 314.7 L 419.2 314.7 L 421.2 308.7 L 423.9 304.8 L 423.9 304.8 L 426.0 305.7 L 423.5 299.0 L 432.4 286.4 L 437.2 284.6 L 438.2 280.2 L 433.4 266.7 L 433.4 266.7 L 438.0 266.1 L 443.4 261.8 L 450.9 261.4 L 460.8 262.7 L 471.7 266.4 L 479.4 266.7 L 483.1 269.0 L 486.8 266.3 L 489.3 270.0 L 498.1 269.2 L 502.0 270.7 L 502.7 262.8 L 505.7 259.3 L 514.1 258.4 Z` },
  { code: "pl", isPlatform: false, d: `M 432.9 229.0 L 433.4 236.3 L 436.1 242.5 L 436.0 248.9 L 430.1 252.2 L 433.1 259.6 L 433.4 266.7 L 433.4 266.7 L 438.2 280.2 L 437.2 284.6 L 432.4 286.4 L 423.5 299.0 L 426.0 305.7 L 423.9 304.8 L 423.9 304.8 L 414.6 299.1 L 407.6 301.2 L 403.0 299.7 L 397.1 302.9 L 392.2 297.5 L 388.2 299.6 L 387.6 298.7 L 387.6 298.7 L 383.2 291.2 L 375.9 290.3 L 375.0 285.5 L 368.3 283.8 L 366.8 287.8 L 361.5 284.6 L 362.1 280.4 L 354.8 279.0 L 350.2 274.0 L 350.2 274.0 L 346.2 264.0 L 346.9 258.6 L 344.5 250.0 L 341.0 244.3 L 343.7 239.9 L 341.4 231.6 L 341.4 231.6 L 348.1 226.7 L 363.3 218.9 L 375.6 213.2 L 385.4 216.1 L 386.1 220.2 L 395.6 220.4 L 395.6 220.4 L 407.6 222.3 L 425.6 222.0 L 425.6 222.0 L 430.6 223.8 L 432.9 229.0 Z` },
  { code: "hu", isPlatform: true,  d: `M 419.2 314.7 L 424.7 318.7 L 425.4 322.6 L 425.4 322.6 L 419.4 325.6 L 414.8 335.4 L 408.9 345.1 L 401.0 347.7 L 401.0 347.7 L 394.9 347.1 L 387.4 350.8 L 387.4 350.8 L 383.8 352.9 L 375.7 350.2 L 368.4 344.2 L 365.3 342.4 L 365.3 342.4 L 363.4 337.6 L 361.7 337.5 L 361.7 337.5 L 365.0 328.2 L 363.1 325.1 L 368.6 325.0 L 369.3 319.1 L 369.3 319.1 L 374.3 322.8 L 377.9 324.4 L 386.1 322.6 L 386.9 319.7 L 390.8 319.2 L 395.6 317.0 L 396.6 317.9 L 401.2 316.1 L 403.5 312.6 L 406.7 311.7 L 417.2 316.2 L 419.2 314.7 Z` },
  { code: "md", isPlatform: false, d: `M 463.6 317.6 L 465.9 315.5 L 472.4 314.0 L 479.6 318.6 L 483.6 319.1 L 488.0 323.1 L 487.3 328.0 L 490.9 330.4 L 492.3 336.4 L 495.7 340.0 L 495.0 342.1 L 496.9 343.5 L 494.3 344.6 L 488.5 344.2 L 487.5 342.2 L 485.5 343.4 L 486.2 345.9 L 483.5 350.4 L 481.8 355.2 L 479.3 356.7 L 479.3 356.7 L 477.6 350.3 L 478.6 344.3 L 478.3 338.1 L 472.7 329.5 L 469.6 323.4 L 466.5 319.1 L 463.6 317.6 Z` },
  { code: "ro", isPlatform: false, d: `M 479.3 356.7 L 483.7 359.3 L 488.3 357.0 L 492.7 359.4 L 492.7 359.4 L 493.0 363.0 L 488.2 366.0 L 485.3 364.7 L 482.5 381.1 L 482.5 381.1 L 476.8 379.7 L 469.7 374.8 L 458.2 378.0 L 453.3 381.4 L 438.9 380.7 L 431.5 378.6 L 427.7 379.6 L 424.8 374.0 L 424.8 374.0 L 423.0 371.6 L 425.3 369.3 L 422.9 367.6 L 419.8 370.7 L 414.1 366.7 L 413.4 361.0 L 407.4 357.7 L 406.3 353.3 L 401.0 347.7 L 401.0 347.7 L 408.9 345.1 L 414.8 335.4 L 419.4 325.6 L 425.4 322.6 L 425.4 322.6 L 429.6 319.5 L 435.6 321.1 L 441.9 321.1 L 446.4 324.7 L 449.8 322.5 L 457.0 321.1 L 459.4 317.6 L 463.6 317.6 L 463.6 317.6 L 466.5 319.1 L 469.6 323.4 L 472.7 329.5 L 478.3 338.1 L 478.6 344.3 L 477.6 350.3 L 479.3 356.7 Z` },
  { code: "lt", isPlatform: false, d: `M 462.3 200.1 L 463.3 207.8 L 455.2 213.3 L 453.0 222.8 L 442.4 229.1 L 432.9 229.0 L 432.9 229.0 L 430.6 223.8 L 425.6 222.0 L 425.6 222.0 L 424.8 217.8 L 425.8 213.1 L 421.5 210.4 L 411.3 207.4 L 411.3 207.4 L 409.2 192.9 L 409.2 192.9 L 420.4 187.5 L 436.8 188.6 L 446.4 186.9 L 447.7 190.5 L 453.0 191.7 L 462.3 200.1 Z` },
  { code: "lv", isPlatform: false, d: `M 470.1 167.1 L 474.8 171.3 L 475.6 180.0 L 478.8 190.4 L 478.8 190.4 L 468.3 197.2 L 462.3 200.1 L 462.3 200.1 L 453.0 191.7 L 447.7 190.5 L 446.4 186.9 L 436.8 188.6 L 420.4 187.5 L 409.2 192.9 L 409.2 192.9 L 409.5 179.6 L 414.3 168.3 L 423.5 162.0 L 431.3 175.6 L 439.2 175.2 L 441.0 161.3 L 441.0 161.3 L 449.4 158.1 L 453.6 160.3 L 462.0 167.1 L 470.1 167.1 Z` },
  { code: "ee", isPlatform: false, d: `M 476.9 129.7 L 478.4 133.1 L 471.4 144.0 L 474.3 161.4 L 470.1 167.1 L 470.1 167.1 L 462.0 167.1 L 453.6 160.3 L 449.4 158.1 L 441.0 161.3 L 441.0 161.3 L 442.1 150.4 L 438.6 152.8 L 432.4 146.1 L 431.5 135.2 L 443.9 129.9 L 456.2 127.1 L 466.8 130.3 L 476.9 129.7 Z` },
  { code: "de", isPlatform: true,  d: `M 341.4 231.6 L 343.7 239.9 L 341.0 244.3 L 344.5 250.0 L 346.9 258.6 L 346.2 264.0 L 350.2 274.0 L 350.2 274.0 L 345.8 275.7 L 343.2 273.9 L 340.8 276.8 L 333.7 279.8 L 330.1 283.7 L 323.0 287.0 L 324.7 291.5 L 325.8 297.9 L 330.7 301.5 L 336.3 308.0 L 336.3 308.0 L 332.8 314.8 L 329.3 316.6 L 330.7 326.1 L 329.8 328.6 L 326.7 325.6 L 322.1 325.2 L 315.1 327.8 L 306.4 327.2 L 305.1 331.0 L 300.1 327.0 L 297.2 327.8 L 297.2 327.8 L 286.7 323.3 L 284.7 326.5 L 276.4 326.4 L 276.4 326.4 L 277.6 316.0 L 282.5 305.9 L 268.5 303.1 L 263.9 299.2 L 263.9 299.2 L 264.4 292.6 L 262.5 289.1 L 262.5 289.1 L 263.6 278.7 L 263.6 278.7 L 261.9 262.3 L 267.8 262.3 L 270.3 256.4 L 272.7 241.6 L 270.9 236.1 L 270.9 236.1 L 272.8 232.6 L 281.0 231.7 L 282.8 235.3 L 289.4 227.2 L 287.2 220.9 L 286.7 211.3 L 286.7 211.3 L 294.1 213.6 L 300.4 211.0 L 300.4 211.0 L 300.5 217.5 L 310.4 221.4 L 310.3 227.4 L 320.3 224.2 L 325.8 219.6 L 336.8 226.2 L 341.4 231.6 Z` },
  { code: "bg", isPlatform: false, d: `M 424.8 374.0 L 427.7 379.6 L 431.5 378.6 L 438.9 380.7 L 453.3 381.4 L 458.2 378.0 L 469.7 374.8 L 476.8 379.7 L 482.5 381.1 L 482.5 381.1 L 477.4 386.7 L 473.9 396.3 L 477.0 403.8 L 477.0 403.8 L 468.6 402.0 L 458.7 406.2 L 458.7 406.2 L 458.5 412.7 L 449.7 413.9 L 442.8 409.4 L 435.0 413.0 L 427.7 412.6 L 427.7 412.6 L 427.0 403.9 L 422.1 399.7 L 422.1 399.7 L 423.7 397.8 L 422.7 396.3 L 424.3 392.0 L 428.0 387.8 L 423.3 382.0 L 422.4 377.1 L 424.8 374.0 Z` },
  { code: "gr", isPlatform: false, d: `M 460.3 487.9 L 459.1 491.4 L 445.0 492.4 L 445.1 490.4 L 433.2 488.1 L 435.0 483.0 L 440.4 487.1 L 448.0 486.4 L 455.3 487.2 L 455.0 489.3 L 460.3 487.9 Z M 427.7 412.6 L 435.0 413.0 L 442.8 409.4 L 449.7 413.9 L 458.5 412.7 L 458.7 406.2 L 458.7 406.2 L 463.4 409.7 L 460.4 417.8 L 458.1 419.3 L 458.1 419.3 L 452.1 418.9 L 447.0 417.7 L 435.2 421.0 L 441.9 428.2 L 437.0 430.3 L 431.6 430.3 L 426.4 423.7 L 424.6 426.5 L 426.7 434.2 L 431.6 440.1 L 427.9 442.8 L 433.4 448.6 L 438.2 452.2 L 438.3 459.2 L 429.3 456.0 L 432.2 462.3 L 426.0 463.6 L 429.7 474.3 L 423.2 474.5 L 415.2 469.2 L 411.5 459.4 L 409.8 451.1 L 406.0 445.4 L 401.0 438.2 L 400.3 434.6 L 400.3 434.6 L 404.9 428.4 L 405.4 424.2 L 408.7 422.4 L 408.8 419.0 L 408.8 419.0 L 415.2 417.9 L 419.0 415.0 L 424.2 415.3 L 425.9 413.0 L 427.7 412.6 Z` },
  { code: "hr", isPlatform: true,  d: `M 365.3 342.4 L 368.4 344.2 L 375.7 350.2 L 383.8 352.9 L 387.4 350.8 L 387.4 350.8 L 389.8 356.2 L 392.9 360.2 L 389.2 365.4 L 389.2 365.4 L 384.7 362.3 L 378.0 362.5 L 369.6 360.2 L 365.0 360.5 L 362.9 363.4 L 359.4 360.2 L 357.3 366.0 L 362.1 372.4 L 364.2 376.6 L 368.7 381.7 L 372.4 384.7 L 376.1 390.3 L 384.8 395.3 L 384.8 395.3 L 383.7 397.6 L 383.7 397.6 L 374.5 392.7 L 368.9 387.8 L 359.9 383.8 L 351.7 373.9 L 353.7 372.8 L 349.2 367.1 L 349.0 362.4 L 342.7 360.2 L 339.8 366.2 L 336.9 361.6 L 337.1 356.8 L 337.4 356.5 L 337.4 356.5 L 344.3 357.0 L 346.1 354.7 L 349.4 356.9 L 353.2 357.2 L 353.2 353.3 L 356.6 351.9 L 357.5 346.2 L 365.3 342.4 Z` },
  { code: "ch", isPlatform: false, d: `M 297.2 327.8 L 297.5 330.3 L 296.1 333.9 L 300.5 336.5 L 305.4 336.9 L 305.4 336.9 L 304.7 342.7 L 300.4 345.1 L 293.1 343.3 L 291.0 349.0 L 286.4 349.5 L 284.7 347.2 L 279.2 352.0 L 274.5 352.7 L 270.3 349.7 L 270.3 349.7 L 266.9 343.5 L 262.2 345.7 L 262.4 339.3 L 269.6 331.2 L 269.2 327.5 L 273.7 328.9 L 276.4 326.4 L 276.4 326.4 L 284.7 326.5 L 286.7 323.3 L 297.2 327.8 Z` },
  { code: "lu", isPlatform: false, d: `M 262.5 289.1 L 264.4 292.6 L 263.9 299.2 L 263.9 299.2 L 261.0 299.5 L 258.9 298.2 L 258.9 298.2 L 259.9 289.7 L 262.5 289.1 Z` },
  { code: "nl", isPlatform: true,  d: `M 270.9 236.1 L 272.7 241.6 L 270.3 256.4 L 267.8 262.3 L 261.9 262.3 L 263.6 278.7 L 263.6 278.7 L 258.2 275.1 L 252.0 268.3 L 243.0 271.6 L 235.8 270.3 L 235.8 270.3 L 240.8 266.0 L 249.4 242.5 L 262.8 235.6 L 270.9 236.1 Z` },
  { code: "pt", isPlatform: false, d: `M 115.1 405.5 L 118.6 402.1 L 122.6 400.2 L 125.1 406.7 L 130.9 406.7 L 132.5 405.0 L 138.2 405.5 L 141.0 412.0 L 136.4 415.5 L 136.3 425.6 L 134.7 427.5 L 134.3 433.5 L 130.1 434.5 L 134.0 442.1 L 131.3 450.3 L 134.7 454.0 L 133.4 457.4 L 129.7 462.0 L 130.5 466.1 L 130.5 466.1 L 126.6 469.3 L 121.5 467.5 L 116.4 468.9 L 117.9 459.3 L 117.0 451.7 L 112.6 450.5 L 110.3 445.8 L 111.0 437.6 L 115.0 432.9 L 115.7 427.8 L 117.7 420.1 L 117.5 414.6 L 115.5 409.9 L 115.1 405.5 Z` },
  { code: "es", isPlatform: false, d: `M 130.5 466.1 L 129.7 462.0 L 133.4 457.4 L 134.7 454.0 L 131.3 450.3 L 134.0 442.1 L 130.1 434.5 L 134.3 433.5 L 134.7 427.5 L 136.3 425.6 L 136.4 415.5 L 141.0 412.0 L 138.2 405.5 L 132.5 405.0 L 130.9 406.7 L 125.1 406.7 L 122.6 400.2 L 118.6 402.1 L 115.1 405.5 L 115.1 405.5 L 115.6 396.1 L 111.6 390.3 L 125.4 380.6 L 137.4 383.0 L 150.5 383.0 L 160.9 385.3 L 169.0 384.6 L 184.8 385.0 L 184.8 385.0 L 188.7 390.2 L 206.7 396.3 L 210.2 393.4 L 221.2 399.4 L 232.6 397.7 L 232.6 397.7 L 233.1 405.3 L 223.9 414.0 L 211.3 416.8 L 210.4 421.1 L 204.4 428.2 L 200.7 438.6 L 204.5 445.8 L 198.8 451.3 L 196.7 459.4 L 189.3 461.9 L 182.4 471.3 L 170.0 471.5 L 160.7 471.2 L 154.6 475.5 L 150.8 480.1 L 146.1 479.1 L 142.4 475.0 L 139.7 468.0 L 130.5 466.1 Z` },
  { code: "ie", isPlatform: false, d: `M 142.8 229.7 L 144.4 241.4 L 137.0 255.9 L 119.7 265.2 L 105.9 262.9 L 113.8 246.1 L 108.7 229.5 L 122.0 216.4 L 129.4 208.4 L 129.4 208.4 L 131.4 217.5 L 129.4 226.5 L 135.4 226.3 L 142.8 229.7 Z` },
  { code: "it", isPlatform: false, d: `M 305.4 336.9 L 311.4 338.9 L 312.5 336.2 L 322.2 333.7 L 324.3 338.7 L 338.3 342.3 L 338.3 342.3 L 337.3 349.3 L 339.6 355.3 L 339.6 355.3 L 331.8 353.2 L 323.9 358.2 L 324.4 365.1 L 323.2 369.0 L 326.4 375.9 L 335.6 382.8 L 340.5 393.8 L 351.4 404.5 L 359.0 404.4 L 361.4 407.3 L 358.7 409.9 L 367.4 414.6 L 374.6 418.6 L 383.0 425.3 L 384.0 427.7 L 382.2 432.2 L 376.8 426.3 L 368.3 424.2 L 364.2 432.4 L 371.2 437.1 L 370.1 443.7 L 366.0 444.5 L 360.8 455.1 L 356.7 456.1 L 356.7 452.3 L 358.7 445.6 L 360.8 442.9 L 357.0 435.6 L 354.0 429.2 L 350.0 427.6 L 347.1 422.1 L 340.8 419.7 L 336.6 414.5 L 329.3 413.7 L 321.7 407.8 L 312.8 399.2 L 306.1 391.6 L 303.1 378.3 L 298.2 376.7 L 290.3 372.2 L 285.8 374.0 L 280.1 380.3 L 276.1 381.3 L 276.1 381.3 L 277.2 375.5 L 271.9 373.7 L 269.3 363.1 L 272.8 358.9 L 269.9 353.6 L 270.3 349.7 L 270.3 349.7 L 274.5 352.7 L 279.2 352.0 L 284.7 347.2 L 286.4 349.5 L 291.0 349.0 L 293.1 343.3 L 300.4 345.1 L 304.7 342.7 L 305.4 336.9 Z M 347.7 453.2 L 355.1 452.1 L 351.6 461.9 L 353.0 465.7 L 351.0 471.9 L 343.5 467.3 L 338.5 466.0 L 324.9 459.8 L 326.2 453.4 L 337.7 454.5 L 347.7 453.2 Z M 288.5 418.3 L 293.4 414.3 L 299.3 423.4 L 297.9 440.3 L 293.5 439.5 L 289.5 443.7 L 285.8 440.3 L 285.4 425.0 L 283.1 417.6 L 288.5 418.3 Z` },
  { code: "dk", isPlatform: false, d: `M 300.4 211.0 L 294.1 213.6 L 286.7 211.3 L 286.7 211.3 L 282.8 201.8 L 282.5 183.9 L 284.1 179.1 L 286.9 173.8 L 295.5 172.6 L 298.9 167.6 L 306.8 162.5 L 306.5 171.8 L 303.6 177.7 L 304.7 182.7 L 310.1 185.3 L 307.7 192.0 L 304.7 190.1 L 297.7 202.6 L 300.4 211.0 Z M 324.3 191.5 L 327.4 200.2 L 321.6 214.1 L 311.3 204.4 L 310.0 197.2 L 324.3 191.5 Z` },
  { code: "gb", isPlatform: false, d: `M 142.8 229.7 L 135.4 226.3 L 129.4 226.5 L 131.4 217.5 L 129.4 208.4 L 129.4 208.4 L 137.6 207.7 L 148.1 218.2 L 142.8 229.7 Z M 173.1 237.3 L 173.2 237.3 L 174.6 227.8 L 168.0 217.4 L 167.9 217.2 L 156.0 214.2 L 153.7 209.6 L 157.3 202.0 L 154.0 197.2 L 148.8 205.3 L 148.2 188.6 L 143.3 179.6 L 146.8 160.9 L 154.4 145.8 L 162.2 147.3 L 174.0 145.7 L 163.6 165.7 L 173.5 163.2 L 184.2 163.3 L 181.7 178.0 L 172.9 193.9 L 183.0 195.0 L 183.8 196.8 L 192.5 217.0 L 199.2 219.8 L 205.2 238.7 L 208.0 245.1 L 219.8 248.2 L 218.6 258.4 L 213.6 263.1 L 217.6 271.2 L 208.8 279.3 L 195.7 279.2 L 179.1 283.4 L 174.5 280.4 L 168.0 287.6 L 159.0 285.8 L 152.1 291.7 L 146.9 288.6 L 161.3 272.4 L 170.0 269.1 L 169.9 269.0 L 154.7 266.4 L 151.9 260.1 L 162.1 255.2 L 156.8 246.5 L 158.6 235.8 L 173.1 237.3 Z` },
  { code: "is", isPlatform: false, d: `M 61.6 -21.2 L 59.3 -5.6 L 70.4 10.5 L 57.7 28.0 L 29.5 43.3 L 21.0 47.3 L 8.2 44.0 L -19.1 37.0 L -9.5 27.1 L -30.8 15.9 L -13.4 11.5 L -13.9 4.6 L -34.4 -0.9 L -27.8 -16.5 L -12.9 -20.1 L 2.3 -3.7 L 17.1 -16.8 L 29.4 -10.0 L 45.4 -22.9 L 61.6 -21.2 Z` },
  { code: "si", isPlatform: true,  d: `M 338.3 342.3 L 346.4 343.4 L 351.3 340.2 L 359.9 339.9 L 361.7 337.5 L 361.7 337.5 L 363.4 337.6 L 365.3 342.4 L 365.3 342.4 L 357.5 346.2 L 356.6 351.9 L 353.2 353.3 L 353.2 357.2 L 349.4 356.9 L 346.1 354.7 L 344.3 357.0 L 337.4 356.5 L 337.4 356.5 L 339.6 355.3 L 339.6 355.3 L 337.3 349.3 L 338.3 342.3 Z` },
  { code: "fi", isPlatform: false, d: `M 482.9 -88.7 L 481.4 -69.8 L 496.4 -52.4 L 487.4 -33.3 L 498.7 -5.5 L 492.1 14.6 L 500.9 31.6 L 497.0 46.0 L 511.4 60.9 L 507.7 71.7 L 498.7 83.8 L 477.8 109.7 L 477.8 109.7 L 460.0 111.2 L 442.8 118.4 L 426.9 122.6 L 421.2 111.8 L 411.8 105.3 L 414.0 85.3 L 409.2 66.5 L 413.9 53.9 L 422.8 40.2 L 445.1 15.7 L 451.6 10.8 L 450.6 0.9 L 437.0 -10.3 L 437.0 -10.3 L 433.7 -19.7 L 433.5 -58.5 L 418.2 -76.5 L 405.2 -89.8 L 405.2 -89.8 L 411.0 -97.0 L 421.9 -82.6 L 434.7 -83.9 L 445.1 -77.4 L 454.5 -89.4 M 482.9 -88.7 Z` },
  { code: "sk", isPlatform: false, d: `M 423.9 304.8 L 421.2 308.7 L 419.2 314.7 L 419.2 314.7 L 417.2 316.2 L 406.7 311.7 L 403.5 312.6 L 401.2 316.1 L 396.6 317.9 L 395.6 317.0 L 390.8 319.2 L 386.9 319.7 L 386.1 322.6 L 377.9 324.4 L 374.3 322.8 L 369.3 319.1 L 369.3 319.1 L 368.4 314.0 L 369.2 312.1 L 369.2 312.1 L 370.5 308.8 L 374.9 309.1 L 378.2 307.6 L 378.5 306.2 L 380.4 305.5 L 381.0 302.1 L 383.2 301.4 L 384.8 298.7 L 387.6 298.7 L 387.6 298.7 L 388.2 299.6 L 392.2 297.5 L 397.1 302.9 L 403.0 299.7 L 407.6 301.2 L 414.6 299.1 L 423.9 304.8 Z` },
  { code: "cz", isPlatform: false, d: `M 350.2 274.0 L 354.8 279.0 L 362.1 280.4 L 361.5 284.6 L 366.8 287.8 L 368.3 283.8 L 375.0 285.5 L 375.9 290.3 L 383.2 291.2 L 387.6 298.7 L 387.6 298.7 L 384.8 298.7 L 383.2 301.4 L 381.0 302.1 L 380.4 305.5 L 378.5 306.2 L 378.2 307.6 L 374.9 309.1 L 370.5 308.8 L 369.2 312.1 L 369.2 312.1 L 364.7 309.3 L 360.1 310.1 L 352.5 305.5 L 349.0 306.6 L 343.5 312.7 L 336.3 308.0 L 336.3 308.0 L 330.7 301.5 L 325.8 297.9 L 324.7 291.5 L 323.0 287.0 L 330.1 283.7 L 333.7 279.8 L 340.8 276.8 L 343.2 273.9 L 345.8 275.7 L 350.2 274.0 Z` },
  { code: "cy", isPlatform: false, d: `M 523.3 489.8 L 525.2 490.4 L 527.8 489.4 L 529.7 489.5 L 530.4 490.3 L 530.6 491.5 L 531.1 491.0 L 532.5 491.2 L 534.4 490.3 L 535.5 490.8 L 535.5 490.8 L 535.7 491.7 L 525.7 496.6 L 520.9 495.0 L 518.7 490.2 L 523.3 489.8 Z` },
  // ── newly added ──────────────────────────────────────────────────────────
  { code: "at", isPlatform: true,  d: `M369.3,319.1L368.6,325.0L363.1,325.1L365.0,328.2L361.7,337.5L359.9,339.9L351.3,340.2L346.4,343.4L338.3,342.3L324.3,338.7L322.2,333.7L312.5,336.2L311.4,338.9L305.4,336.9L300.5,336.5L296.1,333.9L297.5,330.3L297.2,327.8L300.1,327.0L305.1,331.0L306.4,327.2L315.1,327.8L322.1,325.2L326.7,325.6L329.8,328.6L330.7,326.1L329.3,316.6L332.8,314.8L336.3,308.0L343.5,312.7L349.0,306.6L352.5,305.5L360.1,310.1L364.7,309.3L369.2,312.1L368.4,314.0Z` },
  { code: "ba", isPlatform: true,  d: `M384.8,395.3L376.1,390.3L372.4,384.7L368.7,381.7L364.2,376.6L362.1,372.4L357.3,366.0L359.4,360.2L362.9,363.4L365.0,360.5L369.6,360.2L378.0,362.5L384.7,362.3L389.2,365.4L392.7,365.4L390.2,371.4L395.0,376.7L393.5,383.0L391.2,383.6L389.4,384.8L386.2,388.0Z` },
  // ─────────────────────────────────────────────────────────────────────────
  { code: "mk", isPlatform: true,  d: `M 422.1 399.7 L 427.0 403.9 L 427.7 412.6 L 427.7 412.6 L 425.9 413.0 L 424.2 415.3 L 419.0 415.0 L 415.2 417.9 L 408.8 419.0 L 408.8 419.0 L 404.8 415.9 L 403.4 410.3 L 404.6 405.8 L 404.6 405.8 L 405.9 405.9 L 406.3 403.2 L 412.1 401.2 L 414.3 400.7 L 414.3 400.7 L 417.6 399.9 L 422.1 399.7 Z` },
  { code: "rs", isPlatform: true,  d: `M 387.4 350.8 L 394.9 347.1 L 401.0 347.7 L 401.0 347.7 L 406.3 353.3 L 407.4 357.7 L 413.4 361.0 L 414.1 366.7 L 419.8 370.7 L 422.9 367.6 L 425.3 369.3 L 423.0 371.6 L 424.8 374.0 L 424.8 374.0 L 422.4 377.1 L 423.3 382.0 L 428.0 387.8 L 424.3 392.0 L 422.7 396.3 L 423.7 397.8 L 422.1 399.7 L 422.1 399.7 L 417.6 399.9 L 414.3 400.7 L 414.3 400.7 L 414.0 399.7 L 415.1 398.1 L 416.2 394.9 L 414.8 395.0 L 412.9 392.5 L 411.3 391.9 L 410.1 389.7 L 408.2 388.9 L 406.8 387.0 L 405.1 387.8 L 403.7 392.2 L 401.4 393.2 L 401.4 393.2 L 402.2 392.0 L 398.4 389.2 L 395.2 387.8 L 393.8 385.9 L 391.2 383.6 L 391.2 383.6 L 393.5 383.0 L 395.0 376.7 L 390.2 371.4 L 392.7 365.4 L 389.2 365.4 L 389.2 365.4 L 392.9 360.2 L 389.8 356.2 L 387.4 350.8 Z` },
  { code: "me", isPlatform: true,  d: `M 399.6 396.1 L 396.9 397.3 L 396.3 394.8 L 392.1 401.3 L 392.7 405.5 L 392.7 405.5 L 390.7 404.5 L 387.9 400.2 L 383.7 397.6 L 383.7 397.6 L 384.8 395.3 L 384.8 395.3 L 386.2 388.0 L 389.4 384.8 L 391.2 383.6 L 391.2 383.6 L 393.8 385.9 L 395.2 387.8 L 398.4 389.2 L 402.2 392.0 L 401.4 393.2 L 401.4 393.2 L 399.6 396.1 Z` },
];

// ── Flag gradients (objectBoundingBox → fills relative to each country's bbox) ──
const FLAG_DEFS: Record<string, React.ReactNode> = {
  hu: ( // red / white / green
    <linearGradient id="flag-hu" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#CE2939" />
      <stop offset="33.3%" stopColor="#CE2939" />
      <stop offset="33.3%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#477050" />
      <stop offset="100%"  stopColor="#477050" />
    </linearGradient>
  ),
  at: ( // red / white / red
    <linearGradient id="flag-at" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#ED2939" />
      <stop offset="33.3%" stopColor="#ED2939" />
      <stop offset="33.3%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#ED2939" />
      <stop offset="100%"  stopColor="#ED2939" />
    </linearGradient>
  ),
  de: ( // black / red / gold
    <linearGradient id="flag-de" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#000000" />
      <stop offset="33.3%" stopColor="#000000" />
      <stop offset="33.3%" stopColor="#DD0000" />
      <stop offset="66.6%" stopColor="#DD0000" />
      <stop offset="66.6%" stopColor="#FFCE00" />
      <stop offset="100%"  stopColor="#FFCE00" />
    </linearGradient>
  ),
  hr: ( // red / white / blue
    <linearGradient id="flag-hr" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#FF0000" />
      <stop offset="33.3%" stopColor="#FF0000" />
      <stop offset="33.3%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#003DA5" />
      <stop offset="100%"  stopColor="#003DA5" />
    </linearGradient>
  ),
  rs: ( // red / blue / white
    <linearGradient id="flag-rs" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#C6363C" />
      <stop offset="33.3%" stopColor="#C6363C" />
      <stop offset="33.3%" stopColor="#0C4076" />
      <stop offset="66.6%" stopColor="#0C4076" />
      <stop offset="66.6%" stopColor="#FFFFFF" />
      <stop offset="100%"  stopColor="#FFFFFF" />
    </linearGradient>
  ),
  si: ( // white / blue / red
    <linearGradient id="flag-si" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#FFFFFF" />
      <stop offset="33.3%" stopColor="#FFFFFF" />
      <stop offset="33.3%" stopColor="#003DA5" />
      <stop offset="66.6%" stopColor="#003DA5" />
      <stop offset="66.6%" stopColor="#CE2939" />
      <stop offset="100%"  stopColor="#CE2939" />
    </linearGradient>
  ),
  ba: ( // blue field, yellow diagonal (simplified: blue / yellow diagonal)
    <linearGradient id="flag-ba" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"   stopColor="#002395" />
      <stop offset="45%"  stopColor="#002395" />
      <stop offset="45%"  stopColor="#FCDD09" />
      <stop offset="65%"  stopColor="#FCDD09" />
      <stop offset="65%"  stopColor="#002395" />
      <stop offset="100%" stopColor="#002395" />
    </linearGradient>
  ),
  me: ( // gold border, red field
    <linearGradient id="flag-me" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"   stopColor="#D4AF37" />
      <stop offset="12%"  stopColor="#D4AF37" />
      <stop offset="12%"  stopColor="#D4011D" />
      <stop offset="88%"  stopColor="#D4011D" />
      <stop offset="88%"  stopColor="#D4AF37" />
      <stop offset="100%" stopColor="#D4AF37" />
    </linearGradient>
  ),
  mk: ( // red with yellow sun rays (simplified: red / yellow / red horizontal)
    <linearGradient id="flag-mk" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"   stopColor="#CE2028" />
      <stop offset="38%"  stopColor="#CE2028" />
      <stop offset="38%"  stopColor="#F7E54B" />
      <stop offset="62%"  stopColor="#F7E54B" />
      <stop offset="62%"  stopColor="#CE2028" />
      <stop offset="100%" stopColor="#CE2028" />
    </linearGradient>
  ),
  nl: ( // red / white / blue
    <linearGradient id="flag-nl" x1="0" y1="0" x2="0" y2="1" gradientUnits="objectBoundingBox">
      <stop offset="0%"    stopColor="#AE1C28" />
      <stop offset="33.3%" stopColor="#AE1C28" />
      <stop offset="33.3%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#FFFFFF" />
      <stop offset="66.6%" stopColor="#21468B" />
      <stop offset="100%"  stopColor="#21468B" />
    </linearGradient>
  ),
};

const platformMap = new Map(PLATFORM_COUNTRIES.map((c) => [c.code, c]));

interface Props {
  onCountryClick: (country: PlatformCountry) => void;
}

interface Tooltip {
  visible: boolean; x: number; y: number;
  country: PlatformCountry | null; name: string;
}

export function EuropeMap({ onCountryClick }: Props) {
  const [hovered, setHovered] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<Tooltip>({
    visible: false, x: 0, y: 0, country: null, name: "",
  });

  function handleMove(evt: React.MouseEvent<SVGPathElement>, code: string) {
    const country = platformMap.get(code) ?? null;
    const rect = (evt.currentTarget.closest("svg") as SVGSVGElement)?.getBoundingClientRect();
    const x = evt.clientX - (rect?.left ?? 0);
    const y = evt.clientY - (rect?.top ?? 0);
    setHovered(code);
    setTooltip({ visible: true, x, y, country, name: country?.nameLocal ?? code.toUpperCase() });
  }

  function handleLeave() {
    setHovered(null);
    setTooltip((t) => ({ ...t, visible: false }));
  }

  function handleClick(code: string, isPlatform: boolean) {
    if (!isPlatform) return;
    const p = platformMap.get(code);
    if (p) onCountryClick(p);
  }

  return (
    <div className="relative w-full select-none">
      <svg
        viewBox="0 0 700 520"
        style={{ width: "100%", height: "auto" }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {Object.entries(FLAG_DEFS).map(([k, v]) => <g key={k}>{v}</g>)}
        </defs>

        {/* Background countries */}
        {COUNTRIES.filter(c => !c.isPlatform).map(({ code, d }) => (
          <path
            key={code}
            d={d}
            fill="#2a3f5f"
            stroke="#0f1f3a"
            strokeWidth={0.5}
            strokeLinejoin="round"
          />
        ))}

        {/* Platform countries — flag fill */}
        {COUNTRIES.filter(c => c.isPlatform).map(({ code, d }) => {
          const isHov = hovered === code;
          const hasDef = code in FLAG_DEFS;
          return (
            <g key={code}>
              <path
                d={d}
                fill={hasDef ? `url(#flag-${code})` : "#c2540a"}
                stroke="#0f1f3a"
                strokeWidth={1.2}
                strokeLinejoin="round"
                style={{ cursor: "pointer", filter: isHov ? "brightness(1.25) drop-shadow(0 0 3px rgba(255,255,255,0.4))" : "none", transition: "filter 0.15s" }}
                onMouseMove={(e) => handleMove(e, code)}
                onMouseLeave={handleLeave}
                onClick={() => handleClick(code, true)}
              />
              {/* hover overlay */}
              {isHov && (
                <path
                  d={d}
                  fill="rgba(255,255,255,0.22)"
                  stroke="rgba(255,255,255,0.6)"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  style={{ pointerEvents: "none" }}
                />
              )}
            </g>
          );
        })}
      </svg>

      {tooltip.visible && (
        <div
          className="pointer-events-none absolute z-50 rounded-xl border border-white/10 bg-[#0f1f4a]/95 px-3 py-2 text-white shadow-xl backdrop-blur-sm"
          style={{ left: tooltip.x + 14, top: tooltip.y - 12, minWidth: 140 }}
        >
          {tooltip.country ? (
            <>
              <div className="text-base font-black leading-tight">
                {tooltip.country.flag} {tooltip.country.nameLocal}
              </div>
              <div className="text-[11px] text-blue-300">{tooltip.country.nameHr}</div>
              <div className="mt-1 text-[11px] font-mono text-orange-300">{tooltip.country.platform}</div>
              <div className="mt-1.5">
                {LOCAL_MARKET_PATHS[tooltip.country.code] ? (
                  <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-400">Lokalna stranica dostupna</span>
                ) : tooltip.country.isActive ? (
                  <span className="rounded-full bg-green-500/20 px-2 py-0.5 text-[10px] font-bold text-green-400">Platforma dostupna</span>
                ) : tooltip.country.comingSoon ? (
                  <span className="rounded-full bg-orange-500/20 px-2 py-0.5 text-[10px] font-bold text-orange-400">Uskoro</span>
                ) : null}
              </div>
            </>
          ) : (
            <div className="text-[13px] text-gray-400">{tooltip.name}</div>
          )}
        </div>
      )}
    </div>
  );
}
