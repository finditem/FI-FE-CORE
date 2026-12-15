import { formatYmd } from "../formatYmd/formatYmd";
import { parseYmd } from "./parseYmd";

describe("parseYmd", () => {
  it("YYYY-MM-DD를 객체로 바꾼다", () => {
    expect(parseYmd("2026-03-05")).toEqual({ year: 2026, month: 3, day: 5 });
  });

  it("한 자리 월과 일도 받는다", () => {
    expect(parseYmd("2026-1-2")).toEqual({ year: 2026, month: 1, day: 2 });
  });

  it.each([null, "", "2026/03/05", "invalid-date", "26-03-05"])(
    "형식이 맞지 않으면 null을 반환한다: %p",
    (value) => {
      expect(parseYmd(value)).toBeNull();
    }
  );

  it.each(["2026-00-10", "2026-13-10", "2026-03-00", "2026-03-32", "0000-03-05"])(
    "범위를 벗어나면 null을 반환한다: %p",
    (value) => {
      expect(parseYmd(value)).toBeNull();
    }
  );

  it("formatYmd의 결과를 다시 같은 객체로 되돌린다", () => {
    const date = { year: 2026, month: 3, day: 5 };
    expect(parseYmd(formatYmd(date))).toEqual(date);
  });
});
