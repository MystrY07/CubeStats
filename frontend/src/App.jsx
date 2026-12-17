import { useEffect, useState, useCallback } from "react"
import { getSolves, getStats } from "./api"
import SolveModal from "./SolveModal"
import SolveChart from "./SolveChart"
import Timer from "./Timer"
import logo from "./assets/Logo.png"
import "./App.css"

function App() {
  const [solves, setSolves] = useState([])
  const [stats, setStats] = useState(null)
  const [error, setError] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [selectedSolve, setSelectedSolve] = useState(null)

  const loadData = useCallback(async () => {
    try {
      const [solveData, statsData] = await Promise.all([
        getSolves(),
        getStats()
      ])

      setSolves(solveData)
      setStats(statsData)
      setError("")
    } catch {
      setError("Unable to connect to the server.")
    }
  }, [])

  useEffect(() => {
    let active = true

    Promise.all([getSolves(), getStats()])
      .then(([solveData, statsData]) => {
        if (!active) return

        setSolves(solveData)
        setStats(statsData)
        setError("")
      })
      .catch(() => {
        if (active) {
          setError("Unable to connect to the server.")
        }
      })

    return () => {
      active = false
    }
  }, [])

  function formatTime(time) {
    if (time == null) return "—"
    if (time === "DNF") return "DNF"

    return time.toFixed(2)
  }

  function openModal(solve = null) {
    if (document.querySelector(".timerDisplay.running, .timerDisplay.saving, .timerDisplay.ready, .timerDisplay.holding")) {
      return
    }
    setSelectedSolve(solve)
    setShowModal(true)
  }

  function closeModal() {
    setShowModal(false)
    setSelectedSolve(null)
  }

  return (
    <div className="container appContainer">

      <header className="appHeader">
        <img src={logo} alt="" className="appLogo" />
        <h1>Cube<span>Stats</span></h1>
      </header>

      <main>

        {error && (
          <p className="errorMessage">{error}</p>
        )}

        <Timer onSolveSaved={loadData} />

        <section className="statsSection">

          <div className="stat">
            <span>Personal best</span>
            <strong className="personalBest">
              {formatTime(stats?.personal_best)}
            </strong>
          </div>

          <div className="stat">
            <span>Ao5</span>
            <strong>{formatTime(stats?.ao5)}</strong>
          </div>

          <div className="stat">
            <span>Ao12</span>
            <strong>{formatTime(stats?.ao12)}</strong>
          </div>

          <div className="stat">
            <span>Ao100</span>
            <strong>{formatTime(stats?.ao100)}</strong>
          </div>

        </section>

        <section className="historySection">

          <div className="historyHeader">
            <h2>Recent solves</h2>
            <div className="historyControls">

              <span>
                {solves.length} {solves.length === 1 ? "solve" : "solves"}
              </span>

              <button
                className="addButton"
                onClick={() => openModal()}
              >
                + Add solve
              </button>
            </div>
          </div>

          {solves.length === 0 && !error && stats && (
            <p className="emptyMessage">
              No solves recorded yet.
            </p>
          )}

          {solves.length > 0 && (
            <div className="table-responsive">

              <table className="solveTable">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Time</th>
                    <th>Penalty</th>
                    <th>Date</th>
                    <th aria-label="Actions"></th>
                  </tr>
                </thead>

                <tbody>
                  {solves.map((solve, index) => (
                    <tr key={solve.id}>

                      <td>{solves.length - index}</td>

                      <td className="solveTime">
                        {solve.penalty === "DNF"
                          ? "DNF"
                          : formatTime(
                            solve.time +
                            (solve.penalty === "+2" ? 2 : 0)
                          )
                        }
                      </td>

                      <td>
                        {solve.penalty === "None"
                          ? "—"
                          : solve.penalty}
                      </td>

                      <td>
                        {new Date(
                          solve.created_at
                        ).toLocaleDateString("en-IE")}
                      </td>

                      <td className="text-end">
                        <button
                          className="editButton"
                          onClick={() => openModal(solve)}
                          aria-label={`Edit solve ${solves.length - index}`}
                        >
                          Edit
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>

            </div>
          )}
        </section>

        <SolveChart solves={solves} />

        {showModal && (
          <SolveModal
            solve={selectedSolve}
            onClose={closeModal}
            onSaved={loadData}
          />
        )}
      </main>

    </div>
  )
}

export default App