import { formatYmdLabel } from "./formatYmdLabel";

describe("formatYmdLabel", () => {
  it("월과 일을 두 자리로 채워 YYYY.MM.DD로 만든다", () => {
    expect(formatYmdLabel({ year: 2026, month: 3, day: 5 })).toBe("2026.03.05");
  });

  it("두 자리 월과 일은 그대로 둔다", () => {
    expect(formatYmdLabel({ year: 2026, month: 12, day: 31 })).toBe("2026.12.31");
  });
});
