import {useEffect, useMemo} from 'react'
import {Html} from '@react-three/drei'
import * as THREE from 'three'

import type {SauceChartData} from '../meals.ts'
import {FLAT_ON_TABLE} from '../cameraPoses.ts'
import RoundPlate from './RoundPlate.tsx'

// A line chart drawn in sauce on a round plate, with its labels written on the table around it.
// Sizes are in world units. "Screen" directions are as seen from the top-down meal camera:
// screen-right is world -x and screen-up is world +z.

const PLATE_RADIUS = 1.35
const CHART_WIDTH = 2.0 // the chart area on the plate
const CHART_HEIGHT = 1.3
const SAUCE_RADIUS = 0.035 // thickness of the sauce lines
const DOLLOP_RADIUS = 0.07 // the blob at each data point
const FLATTEN = 0.45 // squashes the sauce so it looks poured, not like tubes
const GRID_COLOR = '#d9d0c0'

const PX_PER_UNIT = 400 // Html distanceFactor 1
const LABEL_AREA = 7 // world units across, room for the labels around the plate

interface ScreenPoint {
    x: number
    y: number
}

/** where a data point sits on the plate, in screen directions, with the plate's middle at 0, 0 */
function chartPoint(i: number, count: number, value: number, yMax: number): ScreenPoint {
    const u = count > 1 ? i / (count - 1) : 0.5
    return {x: (u - 0.5) * CHART_WIDTH, y: (value / yMax - 0.5) * CHART_HEIGHT}
}

/** screen directions -> world position on the plate */
const toWorld = (p: ScreenPoint, y = 0) => new THREE.Vector3(-p.x, y, p.y)

export default function SauceChart({chart}: { chart: SauceChartData }) {
    const ticks: number[] = []
    for (let v = 0; v <= chart.yMax + 1e-9; v += chart.yStep) ticks.push(v)

    return (
        // lift so the plate (0.08 thick below y = 0) sits on the table
        <group position={[0, 0.08, 0]}>
            <RoundPlate radius={PLATE_RADIUS}/>

            {/* faint grid lines, darker at 0 */}
            {ticks.map((v) => {
                const y = (v / chart.yMax - 0.5) * CHART_HEIGHT
                return (
                    <mesh key={v} position={toWorld({x: 0, y}, 0.002)}>
                        <boxGeometry args={[CHART_WIDTH, 0.004, v === 0 ? 0.018 : 0.01]}/>
                        <meshBasicMaterial color={v === 0 ? '#b9ad99' : GRID_COLOR}/>
                    </mesh>
                )
            })}

            {chart.series.map((s) => (
                <SauceLine
                    key={s.name}
                    color={s.color}
                    points={s.values.map((v, i) => chartPoint(i, s.values.length, v, chart.yMax))}
                />
            ))}

            <SauceLabels chart={chart} ticks={ticks}/>
        </group>
    )
}

/** one series: a flattened tube through the points, with a dollop on each point */
function SauceLine({points, color}: { points: ScreenPoint[]; color: string }) {
    const geometry = useMemo(() => {
        const path = new THREE.CurvePath<THREE.Vector3>()
        for (let i = 0; i < points.length - 1; i++) {
            path.add(new THREE.LineCurve3(toWorld(points[i]), toWorld(points[i + 1])))
        }
        return new THREE.TubeGeometry(path, 48 * Math.max(1, points.length - 1), SAUCE_RADIUS, 10, false)
    }, [points])
    useEffect(() => () => geometry.dispose(), [geometry])

    return (
        <group position={[0, 0.012, 0]} scale={[1, FLATTEN, 1]}>
            <mesh geometry={geometry} castShadow>
                <meshStandardMaterial color={color} roughness={0.2}/>
            </mesh>
            {points.map((p, i) => (
                <mesh key={i} position={toWorld(p)} castShadow>
                    <sphereGeometry args={[DOLLOP_RADIUS, 20, 12]}/>
                    <meshStandardMaterial color={color} roughness={0.2}/>
                </mesh>
            ))}
        </group>
    )
}

/** title, axis labels and legend, written on the table around the plate (HTML, like the menu) */
function SauceLabels({chart, ticks}: { chart: SauceChartData; ticks: number[] }) {
    const size = LABEL_AREA * PX_PER_UNIT
    // screen point (world units, plate middle = 0, 0) -> px in the label area
    const px = (p: ScreenPoint) => ({left: size / 2 + p.x * PX_PER_UNIT, top: size / 2 - p.y * PX_PER_UNIT})
    const count = chart.xLabels.length
    const multi = chart.series.length > 1

    return (
        // y = 0 is the plate's top; this sits just above the table
        <group position={[0, -0.07, 0]} quaternion={FLAT_ON_TABLE}>
            <Html transform distanceFactor={1} zIndexRange={[100, 0]} pointerEvents="none" wrapperClass="view-shifted">
                <div
                    style={{width: size, height: size}}
                    className="relative select-none font-sans text-[#fff3df] [text-shadow:0_3px_10px_rgba(0,0,0,0.75)]"
                >
                    {/* title, above the plate */}
                    <p
                        className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-[64px] font-bold"
                        style={px({x: 0, y: PLATE_RADIUS + 0.3})}
                    >
                        {chart.title}
                    </p>

                    {/* x labels, under the plate, lined up with the points */}
                    {chart.xLabels.map((label, i) => (
                        <p
                            key={label}
                            className="absolute -translate-x-1/2 whitespace-nowrap text-[48px]"
                            style={px({x: chartPoint(i, count, 0, chart.yMax).x, y: -(PLATE_RADIUS + 0.15)})}
                        >
                            {label}
                        </p>
                    ))}

                    {/* y labels, left of the plate, lined up with the grid lines */}
                    {ticks.map((v) => (
                        <p
                            key={v}
                            className="absolute -translate-x-full -translate-y-1/2 whitespace-nowrap text-[42px] opacity-80"
                            style={px({x: -(PLATE_RADIUS + 0.15), y: (v / chart.yMax - 0.5) * CHART_HEIGHT})}
                        >
                            {v}{chart.unit}
                        </p>
                    ))}

                    {/* one line: write each point's value on the plate, just above it */}
                    {chart.pointLabels && chart.series[0].values.map((v, i) => (
                        <p
                            key={i}
                            className="absolute -translate-x-1/2 -translate-y-full whitespace-nowrap text-[40px] font-bold text-[#4a1d12] [text-shadow:none]"
                            style={px({...chartPoint(i, count, v, chart.yMax), y: chartPoint(i, count, v, chart.yMax).y + 0.1})}
                        >
                            {v}{chart.unit}
                        </p>
                    ))}

                    {/* several lines: legend under the x labels, with each line's latest value */}
                    {multi && (
                        <div
                            className="absolute -translate-x-1/2 flex flex-wrap justify-center gap-x-10 gap-y-2 text-[46px]"
                            style={{...px({x: 0, y: -(PLATE_RADIUS + 0.45)}), width: 3.4 * PX_PER_UNIT}}
                        >
                            {chart.series.map((s) => (
                                <span key={s.name} className="flex items-center gap-3 whitespace-nowrap">
                                    <span className="inline-block size-9 rounded-full" style={{background: s.color}}/>
                                    {s.name} <b>{s.values[s.values.length - 1]}{chart.unit}</b>
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </Html>
        </group>
    )
}
