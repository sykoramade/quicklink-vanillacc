/**
 * Component rendering tests
 */
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { AnalyticsChart } from "@/components/analytics-chart";

describe("AnalyticsChart", () => {
  const mockData = [
    { date: "2024-01-01", count: 5 },
    { date: "2024-01-02", count: 10 },
    { date: "2024-01-03", count: 3 },
    { date: "2024-01-04", count: 0 },
    { date: "2024-01-05", count: 8 },
    { date: "2024-01-06", count: 2 },
    { date: "2024-01-07", count: 15 },
  ];

  it("renders without crashing", () => {
    render(<AnalyticsChart data={mockData} />);
  });

  it("shows total clicks in the period", () => {
    render(<AnalyticsChart data={mockData} />);
    const total = mockData.reduce((sum, d) => sum + d.count, 0); // 43
    expect(screen.getByText("43")).toBeInTheDocument();
  });

  it("shows 'clicks this week' label", () => {
    render(<AnalyticsChart data={mockData} />);
    expect(screen.getByText(/clicks this week/i)).toBeInTheDocument();
  });

  it("renders bars for each day", () => {
    const { container } = render(<AnalyticsChart data={mockData} />);
    // Each day has a flex-1 column container
    const bars = container.querySelectorAll(".flex-1.flex.flex-col");
    expect(bars.length).toBe(7);
  });

  it("shows empty state for zero data", () => {
    const emptyData = Array.from({ length: 7 }, (_, i) => ({
      date: `2024-01-0${i + 1}`,
      count: 0,
    }));
    render(<AnalyticsChart data={emptyData} />);
    expect(screen.getByText(/no clicks in the last 7 days/i)).toBeInTheDocument();
  });
});
