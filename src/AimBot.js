import { bsArr, bsFullArr } from "./data"

export const match = (val1, val2) => round(val1 * 100000) == round(val2 * 100000)
export const min = (val1, val2) => Math.min(val1, val2)
export const max = (val1, val2) => Math.max(val1, val2)
export const round = (val) => Math.round(val)
export const abs = (val) => Math.abs(val)
export const bp = (val) => val * val
export const sqrt = (val) => Math.sqrt(val)
export const sin = (val) => Math.sin(val * Math.PI / 180)
export const cos = (val) => Math.cos(val * Math.PI / 180)
export const atan = (val) => Math.atan(val) * 180 / Math.PI
export const tan = (val) => Math.tan(val * Math.PI / 180)
export const say = (val) => console.log(val)
export const Floor = (val) => val >= 0 ? Math.floor(val) : Math.ceil(val)
export const CheckRound = (val, err) => {
    return abs(val - Math.round(val)) < err
}
export const limit = (min, max, val) => Math.min(Math.max(min, val), max)

//// index start at 0
function GetFactor(pointArr, goc, gio) {
    if (goc < 0) goc = goc + 360
    if (goc >= 0 && goc <= 90) goc = 180 - goc
    if (goc >= 270 && goc <= 360) goc = 540 - goc


    let arr = pointArr.map(item => {
        let fac = 0
        item.factor.forEach(f => {
            if (gio >= f.min && gio < f.max) fac = f.value
        })
        return { goc: item.goc, factor: fac }
    })

    let factor = 0
    arr.forEach((point, index) => {
        if (index > 0) {
            let start = arr[index - 1]
            let end = arr[index]
            if (goc >= start.goc && goc <= end.goc) {


                factor = end.factor - (end.goc - goc) * (end.factor - start.factor) / (end.goc - start.goc)
            }
        }
    }
    )
    return factor
}

// const g = 72.82752727405342
function GetCaption(alpha, direction) {
    if (direction == 'right') {
        if (alpha < 0 && alpha > -135) return 'R1'
        if (alpha < -180 && alpha > -315) return 'R2'
        if (alpha < -360 && alpha > -495) return 'R3'
    }
    if (direction == 'left') {
        if (alpha < 180 && alpha > 45) return 'L1'
        if (alpha < 0 && alpha > -135) return 'L2'
        if (alpha < -180 && alpha > -315) return 'L3'
    }
    return false
    // return alpha.toFixed(0) + '/' + direction
}
function GiaiPT(a, b, c) {
    if (a == 0) {
        if (b == 0) return { x01: -999, x02: -999 }
        if (b != 0) return { x01: -c / b, x02: -c / b }
    } else {
        let delta = b * b - 4 * a * c
        if (delta < 0) return { x01: -999, x02: -999 }
        if (delta == 0) return { x01: -b / (2 * a), x02: -b / (2 * a), delta: delta }
        if (delta > 0) return { x01: (-b + sqrt(delta)) / (2 * a), x02: (-b - sqrt(delta)) / (2 * a), delta: delta }
    }
}


class SignCheck {
    constructor() {
        this.data = []
    }
    push(input) {
        this.data.push(input)
        if (this.data.length > 3) this.data.shift()

        if (this.data.length < 3) {
            return false
        } else {
            let sign1 = this.data[0] - this.data[1]
            let sign2 = this.data[1] - this.data[2]

            if (sign1 * sign2 > 0) return false
            if (sign1 * sign2 <= 0) {
                if (sign1 >= 0) return 'min'
                if (sign1 < 0) return 'max'
            }
        }
    }
    reset() {
        this.data = []
    }
}

class ZeroCheck {
    constructor() {
        this.data = []
    }
    push(input) {
        this.data.push(input)
        if (this.data.length > 3) {
            this.data.shift()
        }
        if (this.data.length < 3) {
            return false
        } else {
            let average = (this.data[0] + this.data[1] + this.data[2]) / 3
            if ((input - average) / average > 0.3) {
                this.data = []
                return false
            } else {
                return this.data[0] * this.data[2] < 0
            }
        }
    }
    reset() {
        this.data = []
    }
}
export class AimBot {
    constructor() {
        this.ThoiGian = 0;
        this.LucBan = 0;
        this.GocBan = 0;
        this.landAngle = 0;

        this.tricoResult = []
    }

    GetBoomerLandAngle(KhoangCachX, Wind, Angle) {
        KhoangCachX = abs(KhoangCachX)
        let SucGioX = max(abs(Floor(cos(Angle) * Wind)), 1)

        let LandAngleHook40 = 40 - (1 - SucGioX) * (40 - 65) / (1 - 24)
        let LandAngleHook50 = 50 - (1 - SucGioX) * (50 - 66) / (1 - 16)
        let LandAngleHook55 = 55 - (1 - SucGioX) * (55 - 67) / (1 - 13)
        let LandAngleBS = 0


        let WindErr = Wind * GetFactor(bsArr, Angle, Wind)
        let distance = abs(KhoangCachX / 25)
        let BSResult = 60 + distance - WindErr

        let y = 277 * sin(BSResult)
        let x = 277 * cos(BSResult)
        x = x + KhoangCachX
        LandAngleBS = atan(y / x)

        return {
            LandAngleHook40: LandAngleHook40.toFixed(0),
            LandAngleHook50: LandAngleHook50.toFixed(0),
            LandAngleHook55: LandAngleHook55.toFixed(0),
            LandAngleBS: LandAngleBS.toFixed(0)
        }


    }

    SolveBoomerBS(KhoangCachX, Wind, Angle) {

        let SucGioX = abs(Floor(cos(Angle) * Wind))
        let LandAngleOrigin = 57 - (1 - SucGioX) * (57 - 36) / (1 - 23)
        let WindErr = Wind * GetFactor(bsArr, Angle, Wind)
        let LandAngle = LandAngleOrigin - WindErr


        let distance = abs(KhoangCachX / 25)
        let GocBan = round(60 + distance - WindErr)
        return {
            GocBan: GocBan.toFixed(0),
            LucBan: 2.5,
        }

    }
    SolveBoomerHookFull(KhoangCachX, Wind, Angle) {


        let WindErr = Wind * GetFactor(bsFullArr, Angle, Wind)
        if (Wind <= 10 && KhoangCachX <= 400) WindErr = max(WindErr - 3, 0)
        if (Wind <= 10 && KhoangCachX > 400 && KhoangCachX <= 800) WindErr = max(WindErr - 1, 0)
        if (Wind >= 10 && KhoangCachX <= 400) WindErr = max(WindErr - 2, 0)
        if (KhoangCachX > 800) WindErr = max(WindErr - 2, 0)


        let distance = abs(KhoangCachX / 25)
        if (KhoangCachX <= 250) distance = abs(KhoangCachX / 22)
        let GocBan = 90 - distance - WindErr
        return {
            GocBan: GocBan.toFixed(0),
            LucBan: 3.99
        }

    }





    SolveSky(KhoangCachX, KhoangCachY, SucGioX, SucGioY, Round, kv = 0.71, tss = 503) { //////
        const GiaTocBase = 17.88 / 24;
        const kg = 1
        //  kv = 0.7///0.677 giảm vận tốc sau khi bung ss 0.645
        const G = -72.84
        const Gx0 = SucGioX * GiaTocBase * 0.99;
        const Gy0 = SucGioY * GiaTocBase * 0.99;
        const x = KhoangCachX
        const y = KhoangCachY
        let tt = tss
        //490 //499
        const tb = tt / 100 /// t bung
        let data = []
        while (tt < 1200) {
            let t = tt / 100 - tb
            let Vx0 = (x - 0.5 * kg * Gx0 * bp(t) - kv * Gx0 * tb * t - 0.5 * Gx0 * bp(tb)) / (tb + kv * t)
            let Vy0 = (y - 0.5 * (G + kg * Gy0) * bp(t) - kv * (G + kg * Gy0) * tb * t - 0.5 * (G + kg * Gy0) * bp(tb)) / (tb + kv * t)
            this.GocBan = atan(Vy0 / Vx0)
            this.LucBan = Vy0 / abs(sin(this.GocBan));
            this.ThoiGian = tt
            let Vxb = Gx0 * tb + Vx0
            let Vyb = (Gy0 + G) * tb + Vy0
            let angleBung = 0
            if (Vxb == 0) {
                angleBung = 0
            } else {
                angleBung = atan(Vyb / Vxb) - 90
            }


            let VxLand = kg * Gx0 * t + kv * Gx0 * tb + Vx0 * kv
            let VyLand = (kg * Gy0 + G) * t + kv * (Gy0 + G) * tb + Vy0 * kv

            let landAngle = 0
            if (VxLand == 0) {
                landAngle = -90
            } else {
                landAngle = atan(VyLand / VxLand)
                if (landAngle > 0) landAngle = landAngle - 180
            }

            let temp = {
                GocBan: this.GocBan.toFixed(1),
                LucBan: (this.LucBan / 100).toFixed(2),
                Err: abs(angleBung - landAngle),
                ThoiGian: tt,
            }

            data.push(temp)

            tt = tt + 1
        }

        let minErr = Math.min(...data.map(item => item.Err))
        let Result = data.find(item => item.Err == minErr)
        // say(data)
        if (Round == true) {
            let temp = data.find(item => abs(item.GocBan - round(Result.GocBan)) < 0.1)
            if (temp !== undefined) {
                Result = {
                    ...temp,
                    GocBan: round(temp.GocBan),
                    LucBan: temp.LucBan + '(' + (temp.LucBan - Result.LucBan).toFixed(1) + ')',
                    PowerErr: (temp.LucBan - Result.LucBan).toFixed(1)
                }
            }
        }

        return { GocBan: Result.GocBan, LucBan: Result.LucBan, ThoiGian: Result.ThoiGian, Err: Result.PowerErr }
    }



    Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, FixTime, FixLuc, FixGoc, Round, offset, mobile, tonado1, tonado2) {
        let mobileVelocityFactor = 1
        let mobileWindFactor = 1
        let bommerFactor = 1  //  
        let Result = 0

        if (mobile == 'boomer_bs') { ///hook 55
            mobileVelocityFactor = 1.14 //0.915// 
            mobileWindFactor = 1.04 // 2.14// 
            bommerFactor = 1
        }
        if (mobile == 'boomer_hook55') { ///hook 55
            mobileVelocityFactor = 1.55 //0.915// 
            mobileWindFactor = 1.9 // 2.14// 
            bommerFactor = 0.35
        }
        if (mobile == 'boomer_hook40') { // hook40
            mobileVelocityFactor = 1.246 //0.915// 
            mobileWindFactor = 1.97 // 2.14// 
            bommerFactor = 0.5
        }
        if (mobile == 'boomer_hook50') { // hook50
            mobileVelocityFactor = 1.44 //0.915// 
            mobileWindFactor = 1.85 // 2.14// 
            bommerFactor = 0.3
        }
        if (mobile == 'boomer') {
            mobileVelocityFactor = 0.915// 
            mobileWindFactor = 2.14// 
        }
        if (mobile == 'BF') {
            mobileVelocityFactor = 1.095
            mobileWindFactor = 0.95
        }
        if (mobile == 'kal') {
            mobileVelocityFactor = 0.959
            mobileWindFactor = 0.985
        }
        if (mobile == 'raon') {
            mobileVelocityFactor = 1.047
            mobileWindFactor = 1
        }
        if (mobile == 'asate') {
            mobileVelocityFactor = 1.015
            mobileWindFactor = 0.995
        }
        if (mobile == 'frog') {
            mobileVelocityFactor = 0.86
            mobileWindFactor = 1.055
        }
        if (mobile == 'ice') {
            mobileVelocityFactor = 0.92
            mobileWindFactor = 0.985
        }
        if (mobile == 'aduka') {
            mobileVelocityFactor = 0.937
            mobileWindFactor = 1.04
        }
        if (mobile == 'mage') {
            mobileVelocityFactor = 0.98
            mobileWindFactor = 1.079
        }
        if (mobile == 'grub') {
            mobileVelocityFactor = 0.91// 0.896
            mobileWindFactor = 1// 0.968
        }
        if (mobile == 'nak') {
            mobileVelocityFactor = 1.123
            mobileWindFactor = 1
        }
        if (mobile == 'JD') {
            mobileVelocityFactor = 0.9205
            mobileWindFactor = 1
        }

        if (mobile == 'light') {
            mobileVelocityFactor = 0.9393
            mobileWindFactor = 1.076
        }

        if (mobile == 'tri') {
            mobileVelocityFactor = 4045 / 3780
            mobileWindFactor = 1
        }
        if (mobile == 'tur') {
            mobileVelocityFactor = 1
            mobileWindFactor = 0.99
        }
        let GiaTocBase = 17.88 / 24;
        let TrongLuc = 72.84

        let Aim = new AimBot


        let GTGioX = SucGioX * GiaTocBase * mobileWindFactor;
        let GTGioY = SucGioY * GiaTocBase * mobileWindFactor * bommerFactor;



        if (mobile == 'tri' && FixGoc == 0 && FixTime == 0 && FixLuc == 0) { //trico calculate 
            // say('tricoCal')
            GTGioY = SucGioY * GiaTocBase * mobileWindFactor - TrongLuc;
            this.tricoResult = []
            let data = []
            let alpha0 = 290
            // let vAlpha = -66.5
            let vAlpha = -65
            const R = 42.1
            let t = 0.5

            let direction = 'left'


            t = 1

            while (t < 11) {  //// 37=3.75  , 61=4.0 /// 30=3.4(28,3.45)  51=3.7
                // alpha0 = direction == 
                let caption = ''

                if (direction == 'left') {
                    if (t > 1.49 && t < 3.9) {
                        caption = 'L1'
                        alpha0 = 90
                        vAlpha = -69.9
                    } else if (t > 3.90 && t < 6) {
                        caption = 'L2'
                        alpha0 = 300
                        if (KhoangCachX > 600) alpha0 = 290
                        vAlpha = -70
                    } else if (t > 6.33 && t < 8.50) {
                        caption = 'L3'
                        alpha0 = 490
                        vAlpha = -69.06
                    } else {
                        caption = ''
                    }
                }


                if (direction == 'right') {
                    if (t > 3.07 && t < 4.5) {
                        caption = 'R1'
                        alpha0 = 202
                        if (KhoangCachX > 300) alpha0 = 190
                        if (KhoangCachX > 450) alpha0 = 180
                        if (KhoangCachX > 550) alpha0 = 140
                        vAlpha = -67.5
                    } else if (t > 5.72 && t < 7) {
                        caption = 'R2'
                        alpha0 = 379
                        vAlpha = -67.74
                    } else if (t > 8.63 && t < 10) {
                        caption = 'R3'
                        alpha0 = 565
                        vAlpha = -67.22
                    } else {
                        caption = ''
                    }
                }

                let alpha = alpha0 + vAlpha * t
                if (caption != '') {

                    let V0y = KhoangCachY / t - 0.5 * GTGioY * t
                    let V0x = KhoangCachX / t - 0.5 * GTGioX * t



                    this.GocBan = atan(V0y / V0x);
                    this.LucBan = V0y / abs(sin(this.GocBan));
                    // let check = this.GocBan.toFixed(1)
                    // if (check == '61.0' && direction == 'left') {
                    //     say({
                    //         LucBan: this.LucBan * mobileVelocityFactor / 100,
                    //         GocBan: this.GocBan,
                    //         Alpha: alpha0 + vAlpha * t,
                    //         Caption:caption,
                    //         ThoiGian:t,
                    //     })
                    // }



                    let kc1Arr = []
                    let kc2Arr = []
                    for (let i = t; i < t + 0.5; i = i + 0.01) {
                        let x1 = 0.5 * GTGioX * bp(i) + V0x * i - R * cos(alpha0 + vAlpha * i)
                        let y1 = 0.5 * GTGioY * bp(i) + V0y * i - R * sin(alpha0 + vAlpha * i)


                        let x2 = 0.5 * GTGioX * bp(i) + V0x * i + R * cos(alpha0 + vAlpha * i)
                        let y2 = 0.5 * GTGioY * bp(i) + V0y * i + R * sin(alpha0 + vAlpha * i)



                        let kc1 = sqrt(bp(x1 - KhoangCachX) + bp(y1 - KhoangCachY))
                        let kc2 = sqrt(bp(x2 - KhoangCachX) + bp(y2 - KhoangCachY))  /// khoảng cách vien 3 đến điểm đích
                        kc1Arr.push(kc1)
                        kc2Arr.push(kc2)
                    }
                    let result = {
                        GocBan: this.GocBan.toFixed(1),
                        LucBan: (this.LucBan * mobileVelocityFactor / 100).toFixed(2),
                        ThoiGian: t.toFixed(2),
                        Caption: caption,
                        Err: Math.min(...kc1Arr) + Math.min(...kc2Arr),
                    }
                    data.push(result)
                }



                t = t + 0.01
                if (direction == 'left' && t > 11) {
                    direction = 'right'//// Quét vòng bên phải
                    t = 1
                }
            }





            let captionArr = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3']
            captionArr.forEach(cap => {
                let temp = data.filter(item => item.Caption == cap)
                if (temp.length > 1) {
                    Result = temp.reduce(function (prev, curr) {
                        return prev.Err < curr.Err ? prev : curr;
                    })
                    this.tricoResult.push(Result)
                }
            })


            this.tricoResult = this.tricoResult.map(item => {
                let GocBan
                let errLuc
                if (Round) {
                    let GocBanFloor = Math.floor(item.GocBan) + offset
                    Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, GocBanFloor, false, 0, mobile)
                    let errLucFloor = (Result.LucBan - item.LucBan).toFixed(1)
                    let GocBanCeil = Math.ceil(item.GocBan) + offset
                    Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, GocBanCeil, false, 0, mobile)
                    let errLucCeil = (Result.LucBan - item.LucBan).toFixed(1)
                    if (abs(errLucFloor) >= abs(errLucCeil)) {
                        errLuc = errLucCeil
                        GocBan = GocBanCeil
                    } else {
                        errLuc = errLucFloor
                        GocBan = GocBanFloor
                    }
                } else {
                    GocBan = Number(item.GocBan) + offset
                    Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, GocBan, false, 0, mobile)
                    errLuc = Number(Result.LucBan - item.LucBan).toFixed(1)
                }

                if (abs(errLuc) >= 0.1 && Round) return { ...item, GocBan: GocBan, LucBan: Result.LucBan + '(' + errLuc + ')' }
                return { ...item, GocBan: GocBan, LucBan: Result.LucBan }
            })




            //////// tìm điểm tổng 3 khoảng cách 3 viên là Min

            // let L1 = this.tricoResult.find(item => item.Caption == 'L1')
            // Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, L1.GocBan - 5, Round, offset, mobile)
            // this.tricoResult = this.tricoResult.map(item => {
            //     if (item.Caption == 'L1') {
            //         return {
            //             ...item,
            //             GocBan: Result.GocBan,
            //             LucBan: Result.LucBan
            //         }
            //     } else {
            //         return item
            //     }
            // })

            Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 130, 0, 0, Round, 0, mobile) //// left 1 spin full
            this.tricoResult.push({
                GocBan: Result.GocBan,
                LucBan: Result.LucBan,
                ThoiGian: 55,
                Alpha: 0,
                Caption: 'L1-',
                Err: 0
            })
            Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 425, 0, 0, Round, 0, mobile) //// left 1 spin full
            this.tricoResult.push({
                GocBan: Result.GocBan,
                LucBan: Result.LucBan,
                ThoiGian: 55,
                Alpha: 0,
                Caption: 'L2-',
                Err: 0
            })
            Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 265, 0, 0, Round, 0, mobile) //// right 1 spin full
            this.tricoResult.push({
                GocBan: Result.GocBan,
                LucBan: Result.LucBan,
                ThoiGian: 55,
                Alpha: 0,
                Caption: 'R1-',
                Err: 0
            })
            Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 570, 0, 0, Round, 0, mobile) //// right 1 spin full
            this.tricoResult.push({
                GocBan: Result.GocBan,
                LucBan: Result.LucBan,
                ThoiGian: 55,
                Alpha: 0,
                Caption: 'R2-',
                Err: 0
            })
            this.tricoResult = this.tricoResult.map(item => {
                return {
                    ...item,
                    Caption: '(' + item.Caption + ')',
                    key: Math.random()
                }
            })
            return this.tricoResult
        } //end trico calculate

        if ((FixLuc == 1) && (FixTime == 0) && (FixGoc != 0)) {  //// calculate tonado
            GTGioY = SucGioY * GiaTocBase * mobileWindFactor - TrongLuc;
            let Result = Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, FixGoc, false, 0, mobile)
            let GocBan = Result.GocBan
            let LucBanOrigin = Aim.LucBan
            let ThoiGianOrigin = Aim.ThoiGian
            let start = max(LucBanOrigin - 50, 0)
            let errArr = [] //// lưu trứ sai số với điểm đích khi đạn chạm đất

            for (let LucBan = start; LucBan < start + 100; LucBan = LucBan + 1) {
                if (abs(LucBan - 226) < 2) {
                    //  say('stop')
                }
                let V0x = LucBan * cos(GocBan)   //// Giữ nguyên góc bắn, thay đổi lực bắn. 
                let V0y = LucBan * sin(GocBan)
                //// calculate t1 , phương trình 0.5*GTGioX*bp(t)+V0x*t - tonado1 = 0
                let delta = bp(V0x) + 2 * GTGioX * tonado1
                let t1 = 0
                if (delta <= 0) {
                    ///// vo nghiem, loại luôn nghiệm kép
                } else {
                    let arr = []
                    arr.push((-V0x + sqrt(delta)) / GTGioX)
                    arr.push((-V0x - sqrt(delta)) / GTGioX)
                    if (GTGioX == 0) {
                        t1 = tonado1 / V0x
                    } else {
                        t1 = arr.find(item => item > 0 && item * 100 < ThoiGianOrigin)
                    }
                }
                if (t1 == 0) continue
                let V0x1 = GTGioX * t1 + V0x  //// vận tốc tại điểm tonado1
                let V0y1 = GTGioY * t1 + V0y

                let V0x2 = V0x1  /// vận tốc tại điểm tonado2 =V tonado1
                let V0y2 = V0y1

                let x01 = 0.5 * GTGioX * bp(t1) + V0x * t1
                let y01 = 0.5 * GTGioY * bp(t1) + V0y * t1
                let x02 = x01 + (tonado2 - tonado1)
                let y02 = y01 + 3 * (tonado2 - tonado1) * V0y1 / V0x1
                /// x = 0.5*GTGioX*bp(t) + V0x2*t + x02  phương trình sau lốc
                //// y = 0.5*GTGioY*bp(t) + V0y2*t + y02

                //// Giải phương trình 0.5*GTGioY*bp(t) + V0y2*t + y02 -KhoangCachY=0
                let t3 = 0
                delta = bp(V0y2) - 2 * GTGioY * (y02 - KhoangCachY)
                if (delta <= 0) {
                    ///// vo nghiem, loại luôn nghiệm kép
                } else {
                    let arr = []
                    arr.push((-V0y2 + sqrt(delta)) / GTGioY)
                    arr.push((-V0y2 - sqrt(delta)) / GTGioY)
                    t3 = arr.find(item => item > 0)
                }
                if (t3 == 0) continue
                errArr.push({
                    value: abs(0.5 * GTGioX * bp(t3) + V0x2 * t3 + x02 - KhoangCachX),
                    LucBan: LucBan
                })
            }

            Result = errArr.reduce(function (prev, curr) {
                return prev.value < curr.value ? prev : curr;
            })
            this.GocBan = Number(GocBan)
            this.LucBan = Result.LucBan

        }   /////// 

        if ((FixLuc == 0) && (FixTime != 0) && (FixGoc == 0)) {   /////// 
            let t = FixTime
            let a = KhoangCachY / (t / 100) + 0.5 * (TrongLuc - GTGioY) * (t / 100); ///// Voy
            let b = KhoangCachX / (t / 100) - 0.5 * GTGioX * (t / 100);  ///// Vox
            this.GocBan = atan(a / b)
            this.LucBan = a / abs(sin(this.GocBan));
            this.ThoiGian = t


            if (Round) {
                Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, round(this.GocBan), 0, 0, mobile);
                if (Aim.LucBan * mobileVelocityFactor <= 400) {
                    this.ThoiGian = Aim.ThoiGian;
                    this.GocBan = round(Aim.GocBan);
                    this.LucBan = Aim.LucBan;
                } else {
                    Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, round(this.GocBan) - 1, 0, 0, mobile);
                    if (Aim.LucBan * mobileVelocityFactor <= 400) {
                        this.ThoiGian = Aim.ThoiGian;
                        this.GocBan = round(Aim.GocBan);
                        this.LucBan = Aim.LucBan;
                    } else {
                        Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, round(this.GocBan) + 1, 0, 0, mobile);
                        if (Aim.LucBan * mobileVelocityFactor <= 400) {
                            this.ThoiGian = Aim.ThoiGian;
                            this.GocBan = round(Aim.GocBan);
                            this.LucBan = Aim.LucBan;
                        }
                    }
                }

            }
            if (offset != 0) {
                Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, 0, 0, this.GocBan + offset, 0, 0, mobile);
                this.ThoiGian = Aim.ThoiGian;
                this.GocBan = Aim.GocBan;
                this.LucBan = Aim.LucBan;
            }
        }
        if ((FixLuc == 0) && (FixTime == 0) && (FixGoc != 0)) {
            let Nghiem = (KhoangCachX * sin(FixGoc) - KhoangCachY * cos(FixGoc)) / (0.5 * GTGioX * sin(FixGoc) + 0.5 * (TrongLuc - GTGioY) * cos(FixGoc));
            if (Nghiem <= 0) {
                this.LucBan = 0;
                this.GocBan = 0;
                this.ThoiGian = 0;
            } else {
                let t = sqrt(Nghiem) * 100;
                Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, t, 0, 0, Round, offset, mobile);
                this.ThoiGian = Aim.ThoiGian;
                this.GocBan = FixGoc + offset;
                this.LucBan = Aim.LucBan;
            }
        }

        if ((FixLuc != 0) && (FixTime == 0) && (FixGoc == 0)) {

            FixLuc = FixLuc / mobileVelocityFactor

            let a = 0.25 * (GTGioX * GTGioX + (TrongLuc - GTGioY) * (TrongLuc - GTGioY));
            let b = (TrongLuc - GTGioY) * KhoangCachY - GTGioX * KhoangCachX - FixLuc * FixLuc;
            let c = KhoangCachX * KhoangCachX + KhoangCachY * KhoangCachY;

            let Delta = b * b - 4 * a * c;

            if (Delta < 0) {
                this.LucBan = 0;
                this.GocBan = 0;
                this.ThoiGian = 0;
            } else {
                let Nghiem1 = (-b + sqrt(Delta)) / (2 * a);
                let Nghiem2 = (-b - sqrt(Delta)) / (2 * a);
                let Nghiem = max(Nghiem1, Nghiem2);

                if (Nghiem >= 0) {
                    let t = sqrt(Nghiem) * 100;
                    Aim.Solve(KhoangCachX, KhoangCachY, SucGioX, SucGioY, t, 0, 0, Round, offset, mobile);
                    this.ThoiGian = Aim.ThoiGian;
                    this.GocBan = Aim.GocBan;
                    this.LucBan = Aim.LucBan;
                }
            }
        }



        if (Round) {
            Result = { GocBan: this.GocBan.toFixed(0), LucBan: (this.LucBan * mobileVelocityFactor / 100).toFixed(2), ThoiGian: this.ThoiGian.toFixed(0), LandAngle: this.landAngle.toFixed(1), key: Math.random() }
        } else {
            Result = { GocBan: this.GocBan.toFixed(1), LucBan: (this.LucBan * mobileVelocityFactor / 100).toFixed(2), ThoiGian: this.ThoiGian.toFixed(0), LandAngle: this.landAngle.toFixed(1), key: Math.random() }
        }

        if (Result.LucBan > 5) Result.LucBan = 9.99
        return Result
    }
}