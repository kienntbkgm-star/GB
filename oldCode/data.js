
let bsArr = [
    {
        goc: 90,
        factor: [{ min: 0, max: 20, value: 0.5 }, { min: 20, max: 27, value: 0.6 }], //factor:[],
        factor1: { min: 0, max: 20, value: 0.5 },
        factor2: { min: 20, max: 27, value: 0.6 }
    },
    {
        goc: 99,
        factor: [{ min: 0, max: 20, value: 0.5 }, { min: 20, max: 27, value: 0.6 }],
        factor1: { min: 0, max: 20, value: 0.5 },
        factor2: { min: 20, max: 27, value: 0.6 }
    },
    {
        goc: 108,
        factor: [{ min: 0, max: 20, value: 0.6 }, { min: 20, max: 27, value: 0.7 }],
        factor1: { min: 0, max: 20, value: 0.6 },
        factor2: { min: 20, max: 27, value: 0.7 }
    },
    {
        goc: 117,
        factor: [{ min: 0, max: 20, value: 0.7 }, { min: 20, max: 27, value: 0.8 }],
        factor1: { min: 0, max: 20, value: 0.7 },
        factor2: { min: 20, max: 27, value: 0.8 }
    },
    {
        goc: 126,
        factor: [{ min: 0, max: 15, value: 0.7 }, { min: 15, max: 27, value: 0.8 }],
        factor1: { min: 0, max: 15, value: 0.7 },
        factor2: { min: 15, max: 27, value: 0.8 }
    },
    {
        goc: 135,
        factor: [{ min: 0, max: 20, value: 0.75 }, { min: 20, max: 27, value: 0.9 }],
        factor1: { min: 0, max: 20, value: 0.75 },
        factor2: { min: 20, max: 27, value: 0.9 }
    },
    {
        goc: 146.25,
        factor: [{ min: 0, max: 20, value: 0.7 }, { min: 20, max: 27, value: 0.8 }],
        factor1: { min: 0, max: 20, value: 0.7 },
        factor2: { min: 20, max: 27, value: 0.8 }
    },
    {
        goc: 157.5,
        factor: [{ min: 0, max: 20, value: 0.66 }, { min: 20, max: 27, value: 0.7 }],
        factor1: { min: 0, max: 20, value: 0.66 },
        factor2: { min: 20, max: 27, value: 0.7 }
    },
    {
        goc: 168.75,
        factor: [{ min: 0, max: 20, value: 0.6 }, { min: 20, max: 27, value: 0.7 }],
        factor1: { min: 0, max: 20, value: 0.6 },
        factor2: { min: 20, max: 27, value: 0.7 }
    },
    {
        goc: 180,
        factor: [{ min: 0, max: 20, value: 0.5 }, { min: 20, max: 27, value: 0.6 }],
        factor1: { min: 0, max: 20, value: 0.5 },
        factor2: { min: 20, max: 27, value: 0.6 }
    },
    {
        goc: 180,
        factor: [{ min: 0, max: 20, value: 0.5 }, { min: 20, max: 27, value: 0.6 }],
        factor1: { min: 0, max: 20, value: 0.5 },
        factor2: { min: 20, max: 27, value: 0.6 }
    },
    {
        goc: 187.5,
        factor: [{ min: 0, max: 20, value: 0.4 }, { min: 20, max: 27, value: 0.5 }],
        factor1: { min: 0, max: 20, value: 0.4 },
        factor2: { min: 20, max: 27, value: 0.5 }
    },
    {
        goc: 195,
        factor: [{ min: 0, max: 20, value: 0.33 }, { min: 20, max: 27, value: 0.4 }],
        factor1: { min: 0, max: 20, value: 0.33 },
        factor2: { min: 20, max: 27, value: 0.4 }
    },
    {
        goc: 202.5,
        factor: [{ min: 0, max: 20, value: 0.3 }, { min: 20, max: 27, value: 0.3 }],
        factor1: { min: 0, max: 20, value: 0.3 },
        factor2: { min: 20, max: 27, value: 0.3 }
    },
    {
        goc: 210,
        factor: [{ min: 0, max: 20, value: 0.25 }, { min: 20, max: 27, value: 0.25 }],
        factor1: { min: 0, max: 20, value: 0.25 },
        factor2: { min: 20, max: 27, value: 0.25 }
    },
    {
        goc: 217.5,
        factor: [{ min: 0, max: 20, value: 0.2 }, { min: 20, max: 27, value: 0.2 }],
        factor1: { min: 0, max: 20, value: 0.2 },
        factor2: { min: 20, max: 27, value: 0.2 }
    },
    {
        goc: 225,
        factor: [{ min: 0, max: 20, value: 0.1 }, { min: 20, max: 27, value: 0.1 }],
        factor1: { min: 0, max: 20, value: 0.1 },
        factor2: { min: 20, max: 27, value: 0.1 }
    },
    {
        goc: 270,
        factor: [{ min: 0, max: 20, value: 0.1 }, { min: 20, max: 27, value: 0.1 }],
        factor1: { min: 0, max: 20, value: 0.1 },
        factor2: { min: 20, max: 27, value: 0.1 }
    },
]


let bsFullArr = [
    {
        goc: 90 + 45 / 2,
        factor: [{ min: 0, max: 27, value: 0.1 }],
    },
    {
        goc: 90 + 45 * 3 / 4,
        factor: [{ min: 0, max: 27, value: 0.2 }],
    },
    {
        goc: 135,
        factor: [{ min: 0, max: 27, value: 0.33 }],
    },
    {
        goc: 135 + 45 / 4,
        factor: [{ min: 0, max: 27, value: 0.4 }],
    },
    {
        goc: 135 + 45 * 2 / 4,
        factor: [{ min: 0, max: 27, value: 0.5 }],
    },
    {
        goc: 135 + 45 * 3 / 4,
        factor: [{ min: 0, max: 27, value: 0.7 }],
    },
    {
        goc: 180,
        factor: [{ min: 0, max: 27, value: 0.8 }],
    },
    {
        goc: 180 + 45 / 4,
        factor: [{ min: 0, max: 27, value: 0.75 }],
    },
    {
        goc: 180 + 45*2 / 4,
        factor: [{ min: 0, max: 27, value: 0.75 }],
    },
    {
        goc: 180 + 45*3 / 4,
        factor: [{ min: 0, max: 27, value: 0.75 }],
    },
    {
        goc: 225,
        factor: [{ min: 0, max: 27, value: 0.7 }],
    },
    {
        goc: 225 + 45/4,
        factor: [{ min: 0, max: 27, value: 0.6 }],
    },
    {
        goc: 225 + 45*2/4,
        factor: [{ min: 0, max: 27, value: 0.5 }],
    },
    {
        goc: 225 + 45*3/4,
        factor: [{ min: 0, max: 27, value: 0.33}],
    },
    {
        goc: 270,
        factor: [{ min: 0, max: 27, value: 0.33}],
    },
]


export { bsArr , bsFullArr}


// Full Power Backshots
// Calculate the needed angle for a 2.5 bar backshot using the HongHong system:
// Click here if you don't already know it.
// Then lower 2 angles and fire with full power (Credit to Sayo for showing me this).
// In very upward wind you might need to lower more than 2 angles or walk a bit away from
// the enemy after lowering 2. In wind that isn't so vertical you might need to lower only 1.
// But the 2 angle rule is a good place to start.




