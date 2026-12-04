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

  it('ignores spaces around colons, semicolons, commas and brackets', () => {
    expect(isAcceptedAnswer('margin:auto', ['margin: auto'])).toBe(true)
    expect(isAcceptedAnswer('margin : 0  auto ;', ['margin: 0 auto'])).toBe(true)
    expect(isAcceptedAnswer('@media (max-width:600px){', ['@media (max-width: 600px) {'])).toBe(
      true,
    )
    expect(
      isAcceptedAnswer('width=device-width,initial-scale=1', [
        'width=device-width, initial-scale=1',
      ]),
    ).toBe(true)
  })

  it('ignores a semicolon at the end', () => {
    expect(isAcceptedAnswer('display: flex;', ['display: flex'])).toBe(true)
    expect(isAcceptedAnswer('display: flex', ['display: flex;'])).toBe(true)
  })

  it('still tells commands apart that differ in their spaces between words', () => {
    expect(isAcceptedAnswer('gitadd .', ['git add .'])).toBe(false)
    expect(isAcceptedAnswer('git add.', ['git add .'])).toBe(false)
  })

  it('ignores a leading sudo', () => {
    expect(isAcceptedAnswer('sudo docker ps', ['docker ps'])).toBe(true)
    expect(isAcceptedAnswer('docker ps', ['sudo docker ps'])).toBe(true)
    expect(isAcceptedAnswer('docker sudo ps', ['docker ps'])).toBe(false)
  })

  it('rejects a different command', () => {
    expect(isAcceptedAnswer('git branch feature', accepted)).toBe(false)
  })
})
