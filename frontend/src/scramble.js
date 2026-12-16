//generator ranomdly selects 20 moves while preventing consecutive moves on the same axis.
export function generateScramble(length = 20) {
    const faces = ["R", "L", "U", "D", "F", "B"]
    const modifiers = ["", "'", "2"]

    const axes = {
        R: 0,
        L: 0,
        U: 1,
        D: 1,
        F: 2,
        B: 2
    }

    const scramble = []
    let previousAxis = null

    for (let i = 0; i < length; i++) {
        let face

        do {
            face = faces[Math.floor(Math.random() * faces.length)]
        } while (axes[face] === previousAxis)

        const modifier = modifiers[
            Math.floor(Math.random() * modifiers.length)
        ]

        scramble.push(face + modifier)
        previousAxis = axes[face]
    }

    return scramble.join(" ")
}