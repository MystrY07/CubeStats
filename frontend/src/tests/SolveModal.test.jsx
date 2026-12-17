// @vitest-environment jsdom

import { describe, test, expect, vi, beforeEach, afterEach } from "vitest"
import {
    render,
    screen,
    fireEvent,
    waitFor,
    cleanup
} from "@testing-library/react"

import "@testing-library/jest-dom/vitest"

import SolveModal from "../SolveModal"
import { createSolve, updateSolve, deleteSolve } from "../api"


// Mock API requests with simulated ones while testing
vi.mock("../api", () => ({
    createSolve: vi.fn(),
    updateSolve: vi.fn(),
    deleteSolve: vi.fn()
}))


const exampleSolve = {
    id: 1,
    time: 15.32,
    penalty: "None",
    scramble: "R U F2",
    notes: "Good solve"
}


beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function () {
        this.setAttribute("open", "")
    }

    HTMLDialogElement.prototype.close = function () {
        this.removeAttribute("open")
    }

    vi.resetAllMocks()
})


afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
})


describe("Solve modal", () => {

    test("displays the add solve form", () => {
        render(
            <SolveModal
                solve={null}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />
        )

        expect(
            screen.getByRole("heading", { name: "Add solve" })
        ).toBeInTheDocument()

        expect(
            screen.getByLabelText(/time/i)
        ).toHaveValue(null)
    })


    test("creates a new solve", async () => {
        const onSaved = vi.fn()

        render(
            <SolveModal
                solve={null}
                onClose={vi.fn()}
                onSaved={onSaved}
            />
        )

        fireEvent.change(screen.getByLabelText(/time/i), {
            target: { value: "12.45" }
        })

        fireEvent.click(
            screen.getByRole("button", { name: "Add solve" })
        )

        await waitFor(() => {
            expect(createSolve).toHaveBeenCalledWith({
                time: 12.45,
                penalty: "None",
                scramble: null,
                notes: null
            })

            expect(onSaved).toHaveBeenCalled()
        })
    })


    test("loads existing solve details when editing", () => {
        render(
            <SolveModal
                solve={exampleSolve}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />
        )

        expect(
            screen.getByLabelText(/time/i)
        ).toHaveValue(15.32)

        expect(
            screen.getByLabelText(/notes/i)
        ).toHaveValue("Good solve")

        expect(
            screen.getByLabelText(/scramble/i)
        ).toHaveValue("R U F2")
    })


    test("updates an existing solve penalty", async () => {
        render(
            <SolveModal
                solve={exampleSolve}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />
        )

        fireEvent.change(screen.getByLabelText(/penalty/i), {
            target: { value: "+2" }
        })

        fireEvent.click(
            screen.getByRole("button", { name: "Save changes" })
        )

        await waitFor(() => {
            expect(updateSolve).toHaveBeenCalledWith(1, {
                time: 15.32,
                penalty: "+2",
                scramble: "R U F2",
                notes: "Good solve"
            })
        })
    })


    test("deletes a solve after confirmation", async () => {
        vi.spyOn(window, "confirm").mockReturnValue(true)

        render(
            <SolveModal
                solve={exampleSolve}
                onClose={vi.fn()}
                onSaved={vi.fn()}
            />
        )

        fireEvent.click(
            screen.getByRole("button", { name: "Delete" })
        )

        await waitFor(() => {
            expect(deleteSolve).toHaveBeenCalledWith(1)
        })
    })

})