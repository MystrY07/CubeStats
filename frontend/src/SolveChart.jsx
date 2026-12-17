import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer
} from "recharts"

function SolveChart({ solves }) {

    const chartData = solves
        .slice(0, 50)
        .reverse()
        .map((solve, index, recent) => ({
            number: solves.length - recent.length + index + 1,
            time: solve.penalty === "DNF"
                ? null
                : Number(
                    (solve.time + (solve.penalty === "+2" ? 2 : 0))
                        .toFixed(2)
                )
        }))

    return (
        <section className="chartSection">

            <div className="chartHeader">
                <h2>Progression</h2>
                <span>Last {chartData.length} solves</span>
            </div>

            {chartData.filter(solve => solve.time !== null).length < 2 ? (

                <p className="emptyMessage">
                    Record at least two successful solves to see your progress.
                </p>

            ) : (

                <ResponsiveContainer width="100%" height={250}>

                    <LineChart
                        data={chartData}
                        margin={{ top: 10, right: 15, bottom: 5, left: 0 }}
                    >

                        <CartesianGrid
                            stroke="var(--border)"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="number"
                            stroke="var(--muted)"
                            tickLine={false}
                            axisLine={false}
                            fontSize={12}
                            minTickGap={20}
                        />

                        <YAxis
                            stroke="var(--muted)"
                            tickLine={false}
                            axisLine={false}
                            fontSize={12}
                            unit="s"
                            width={55}
                            domain={["auto", "auto"]}
                        />

                        <Tooltip
                            contentStyle={{
                                backgroundColor: "var(--background)",
                                border: "1px solid var(--border)",
                                borderRadius: "6px",
                                fontSize: "14px"
                            }}
                            labelFormatter={(value) => `Solve #${value}`}
                            formatter={(value) => [
                                `${Number(value).toFixed(2)}s`,
                                "Time"
                            ]}
                            cursor={{ stroke: "var(--muted)" }}
                        />

                        <Line
                            type="linear"
                            dataKey="time"
                            stroke="var(--accent)"
                            strokeWidth={2}
                            dot={{ r: 2, fill: "var(--accent)" }}
                            activeDot={{ r: 5 }}
                            connectNulls={false}
                            isAnimationActive={false}
                        />

                    </LineChart>

                </ResponsiveContainer>

            )}

        </section>
    )
}

export default SolveChart