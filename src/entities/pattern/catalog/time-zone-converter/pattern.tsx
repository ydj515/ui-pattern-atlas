import { BASE_TAGS, type Pattern } from "@/entities/pattern/model/pattern";

export const timeZoneConverterPattern: Pattern = {
  slug: "time-zone-converter",
  name: "Time Zone Converter",
  nameKo: "시간대 변환 시간 선택",
  aliases: [
    "시간대 변환",
    "세계 시간",
    "해외 회의 시간",
    "타임존",
    "time zone converter",
    "world clock",
  ],
  category: "special-input",
  summary: "한 도시의 시간을 고르면 다른 도시의 날짜·시간을 함께 보여 주기",
  description:
    "시간대 변환 시간 선택은 기준 도시의 날짜와 시간을 고르면 같은 순간의 다른 도시 시간을 함께 보여 줍니다. 날짜가 달라지는 도시에는 전날·다음 날을, 업무 시간을 벗어나면 그 사실을 표시하고, 서머타임이 있는 날짜에는 시차도 그에 맞게 바뀝니다.",
  tags: [...BASE_TAGS, "Time zones", "Scheduling"],
  loadGuide: () =>
    import("@/entities/pattern/catalog/time-zone-converter/guide").then((m) => m.guide),
  loadPreview: () =>
    import("@/entities/pattern/catalog/time-zone-converter/TimeZoneConverterDemo").then(
      (m) => m.TimeZoneConverterDemo,
    ),
  loadThumbnail: () =>
    import("@/entities/pattern/catalog/time-zone-converter/TimeZoneConverterThumbnail").then(
      (m) => m.TimeZoneConverterThumbnail,
    ),
  sources: [
    {
      fileName: "TimeZoneConverter.tsx",
      role: "Component",
      load: () => import("@/shared/ui/patterns/time-zone-converter/TimeZoneConverter.tsx?raw"),
    },
    {
      fileName: "TimeZoneConverterDemo.tsx",
      role: "Usage",
      load: () =>
        import("@/entities/pattern/catalog/time-zone-converter/TimeZoneConverterDemo.tsx?raw"),
    },
  ],
};
