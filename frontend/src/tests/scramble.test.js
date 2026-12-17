import { describe, test, expect } from "vitest"
import { generateScramble } from "../scramble"

describe("Scramble generator", () => {

    test("generates 20 moves by default", () => {
        const scramble = generateScramble()

        expect(scramble.split(" ")).toHaveLength(20)
    })

    test("supports custom scramble lengths", () => {
        const scramble = generateScramble(10)

        expect(scramble.split(" ")).toHaveLength(10)
    })

    test("only generates valid cube moves", () => {
        const moves = generateScramble().split(" ")

        moves.forEach(move => {
            expect(move).toMatch(/^[RLUDFB]['2]?$/)
        })
    })

    test("prevents consecutive moves on the same axis", () => {
        const axes = {
            R: 0,
            L: 0,
            U: 1,
            D: 1,
            F: 2,
            B: 2
        }

        const moves = generateScramble(100).split(" ")

        for (let i = 1; i < moves.length; i++) {
            const previous = moves[i - 1][0]
            const current = moves[i][0]

            expect(axes[current]).not.toBe(axes[previous])
        }
    })

    test("returns an empty scramble for zero moves", () => {
        expect(generateScramble(0)).toBe("")
    })

})