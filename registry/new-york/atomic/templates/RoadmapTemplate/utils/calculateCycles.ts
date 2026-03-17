import { getWeekNumber } from '@/utilities/date'
import type { Sprint, Cycle } from '@/components/atomic/organisms/RoadmapHeader'

/**
 * Calculate sprint cycles for a given start year
 *
 * Business logic:
 * - Each cycle contains 2 sprints
 * - Each sprint is 14 days (2 weeks)
 * - Cycles are numbered 1-13 (repeating)
 * - Sprints are numbered 1-26 (repeating)
 * - Calculation starts from first Monday of the year
 *
 * @param startYear - Year to start calculation from
 * @returns Array of cycles with their sprints
 */
export function calculateCycles(startYear: number): Cycle[] {
  const cycles: Cycle[] = []
  const currentDate = new Date(startYear, 0, 1)
  let cycleNum = 1
  const endDate = new Date(startYear + 1, 11, 31) // End of next year

  // Find first Monday of the year (or last Monday of previous year)
  while (currentDate.getDay() !== 1) {
    currentDate.setDate(currentDate.getDate() - 1)
  }

  while (currentDate < endDate) {
    const cycleStartDate = new Date(currentDate)
    const sprints: Sprint[] = []

    // Two sprints per cycle
    for (let i = 0; i < 2; i++) {
      const absoluteSprintNum = (cycleNum - 1) * 2 + i + 1
      const sprintNum = ((absoluteSprintNum - 1) % 26) + 1 // Modulo 26 for 1-26 repeat
      const sprintStartDate = new Date(currentDate)
      const sprintEndDate = new Date(currentDate)
      sprintEndDate.setDate(currentDate.getDate() + 13) // 14 days sprint (0-13)

      // Calculate calendar weeks for this sprint
      const kws: number[] = []
      const tempDate = new Date(sprintStartDate)
      while (tempDate <= sprintEndDate) {
        const kw = getWeekNumber(tempDate)
        if (!kws.includes(kw)) {
          kws.push(kw)
        }
        tempDate.setDate(tempDate.getDate() + 1)
      }

      sprints.push({
        number: sprintNum,
        startDate: new Date(sprintStartDate),
        endDate: new Date(sprintEndDate),
        kw: kws
      })

      currentDate.setDate(currentDate.getDate() + 14) // Next sprint
    }

    cycles.push({
      number: ((cycleNum - 1) % 13) + 1, // Modulo 13 for 1-13 repeat
      startDate: cycleStartDate,
      endDate: new Date(currentDate.getTime() - 1), // End of cycle
      sprints
    })

    cycleNum++
  }

  return cycles
}
