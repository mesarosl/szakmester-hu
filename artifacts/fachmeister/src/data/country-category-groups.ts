export type CountryCategoryGroupId = "haz" | "auto" | "egyeb";

/** Parent source IDs and canonical groups, normalized from baseline142-content.json. */
const PARENT_SOURCE_IDS_BY_GROUP = {
  haz: [
    895, 831, 898, 10, 901, 109, 905, 906, 908, 909, 910, 911, 912, 913, 914, 3, 917,
    918, 920, 922, 20, 925, 930, 932, 933, 934, 935, 936, 4, 938, 7, 65, 941, 48, 944,
    49, 946, 947, 949, 950, 951, 953, 956, 52, 958, 960, 1, 1048, 1049, 1050,
  ],
  auto: [
    116, 31, 968, 32, 970, 971, 972, 973, 15, 975, 976, 56, 978, 33, 980, 981, 982, 983,
    984, 1047,
  ],
  egyeb: [
    903, 915, 923, 926, 927, 928, 931, 952, 955, 959, 962, 985, 986, 74, 988, 989, 71,
    991, 992, 994, 995, 78, 41, 998, 34, 1000, 1001, 1002, 1003, 1004, 1005, 1006, 1007,
    1008, 1009, 1010, 1011, 1012, 13, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 60, 1022,
    1023, 151, 1025, 1026, 1027, 1028, 73, 1030, 1031, 1032, 1033, 1034, 1035, 1036, 1037,
    1038, 1039, 61, 130, 1042, 1043, 1044, 1045, 1046,
  ],
} as const satisfies Record<CountryCategoryGroupId, readonly number[]>;

const expectedCounts: Record<CountryCategoryGroupId, number> = { haz: 50, auto: 20, egyeb: 72 };
const entries = Object.entries(PARENT_SOURCE_IDS_BY_GROUP).flatMap(([group, ids]) =>
  ids.map((id) => [id, group] as const),
);
const groupBySourceId = Object.fromEntries(entries) as Record<number, CountryCategoryGroupId>;

if (
  entries.length !== 142
  || new Set(entries.map(([id]) => id)).size !== 142
  || Object.entries(PARENT_SOURCE_IDS_BY_GROUP).some(([group, ids]) => ids.length !== expectedCounts[group as CountryCategoryGroupId])
) {
  throw new Error("Country source-ID grouping does not match the reviewed 50/20/72 parent baseline.");
}

export const COUNTRY_PARENT_GROUP_BY_SOURCE_ID: Readonly<Record<number, CountryCategoryGroupId>> =
  Object.freeze(groupBySourceId);
export const COUNTRY_PARENT_GROUP_COUNTS = Object.freeze(expectedCounts);