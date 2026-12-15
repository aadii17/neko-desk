/* The book's pages, in order. The index is the printed page number; 0 is the inside of the front
 * cover, which isn't numbered. Open, the book shows two pages side by side (0-1, 2-3, 4-5...);
 * on a phone, one at a time.
 *
 * The order runs from the big picture down, like most paper planners: the year, the year's goals,
 * the month (with its habits and review), the week, the day; then memories, notes, and a look back
 * at the year to finish. */

export const PAGES = [
  { key: 'bookplate' }, // 0: inside the front cover
  { key: 'contents' }, // 1
  { key: 'year-a', section: 'year' }, // 2: January to June, birthdays and special days
  { key: 'year-b', section: 'year' }, // 3: July to December, important dates
  { key: 'goals', section: 'goals' }, // 4: the year's goals
  { key: 'vision', section: 'goals' }, // 5: a word for the year, deadlines by quarter
  { key: 'month-a', section: 'month' }, // 6: the calendar
  { key: 'month-b', section: 'month' }, // 7: this month's plans and notes
  { key: 'habits', section: 'month' }, // 8: the month's habit grid
  { key: 'review', section: 'month' }, // 9: the month in review
  { key: 'week-a', section: 'week' }, // 10: Monday to Thursday
  { key: 'week-b', section: 'week' }, // 11: Friday to Sunday, priorities
  { key: 'day-a', section: 'day' }, // 12: the schedule
  { key: 'day-b', section: 'day' }, // 13: tasks, habits, notes
  { key: 'journal-a', section: 'journal' }, // 14: the entries
  { key: 'journal-b', section: 'journal' }, // 15: the open entry
  { key: 'bucket-a', section: 'bucket' }, // 16: the list
  { key: 'bucket-b', section: 'bucket' }, // 17: the dream board
  { key: 'notes-a', section: 'notes' }, // 18
  { key: 'notes-b', section: 'notes' }, // 19
  { key: 'year-review-a', section: 'review' }, // 20: the year in numbers, month by month
  { key: 'year-review-b', section: 'review' }, // 21: looking back
]
export const LAST_PAGE = PAGES.length - 1

// where things are, for links between pages
export const PAGE = {
  contents: 1, year: 2, goals: 4, month: 6, habits: 8, review: 9, week: 10, day: 12,
  journal: 14, entry: 15, bucket: 16, notes: 18, yearReview: 20,
}

// the index tabs on the book's edge, one per section
export const SECTIONS = [
  { key: 'year', tab: 'Year', page: 2, color: 'green' },
  { key: 'goals', tab: 'Goals', page: 4, color: 'rose' },
  { key: 'month', tab: 'Month', page: 6, color: 'peach' },
  { key: 'week', tab: 'Week', page: 10, color: 'blue' },
  { key: 'day', tab: 'Day', page: 12, color: 'lavender' },
  { key: 'journal', tab: 'Journal', page: 14, color: 'yellow' },
  { key: 'bucket', tab: 'Bucket', page: 16, color: 'green' },
  { key: 'notes', tab: 'Notes', page: 18, color: 'blue' },
  { key: 'review', tab: 'Review', page: 20, color: 'lavender' },
]

// the contents page
export const CONTENTS = [
  { label: 'Year at a glance', page: 2, color: 'green' },
  { label: 'Birthdays and special days', page: 2, color: 'green', sub: true },
  { label: 'Goals for the year', page: 4, color: 'rose' },
  { label: 'Month', page: 6, color: 'peach' },
  { label: 'Habit tracker', page: 8, color: 'peach', sub: true },
  { label: 'Month in review', page: 9, color: 'peach', sub: true },
  { label: 'Week', page: 10, color: 'blue' },
  { label: 'Day', page: 12, color: 'lavender' },
  { label: 'Journal', page: 14, color: 'yellow' },
  { label: 'Bucket list', page: 16, color: 'green' },
  { label: 'Notes', page: 18, color: 'blue' },
  { label: 'Year in review', page: 20, color: 'lavender' },
]
