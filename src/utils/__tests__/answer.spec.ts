import { describe, expect, it } from 'vitest'
import { isAcceptedAnswer } from '../answer'

const accepted = ['git switch -c feature', 'git checkout -b feature']

describe('isAcceptedAnswer', () => {
  it('accepts any of the listed answers', () => {
    expect(isAcceptedAnswer('git checkout -b feature', accepted)).toBe(true)
  })

  it('ignores case and extra spaces', () => {
    expect(isAcceptedAnswer('  Git   switch -c feature ', accepted)).toBe(true)
  })

  it('treats single and double quotes alike', () => {
    expect(isAcceptedAnswer("git commit -m 'fix'", ['git commit -m "fix"'])).toBe(true)
  })

  it('rejects a different command', () => {
    expect(isAcceptedAnswer('git branch feature', accepted)).toBe(false)
  })
})
