import React, { useState } from 'react'
import { fireEvent, render, screen } from '@/testUtils'
import CustomTextarea from './CustomTextarea'
import { withProtocol } from './withProtocol'

const originalInnerText = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerText')

beforeAll(() => {
  // jsdom has no innerText; like a browser, this counts a line break as one character
  Object.defineProperty(HTMLElement.prototype, 'innerText', {
    configurable: true,
    get() {
      return Array.from(this.childNodes)
        .map((node) => {
          if (node.nodeName === 'BR') {
            return '\n'
          }
          return node.nodeType === Node.ELEMENT_NODE ? node.innerText : node.textContent
        })
        .join('')
    },
    set(value) {
      this.textContent = value
    },
  })
})

afterAll(() => {
  if (originalInnerText) {
    Object.defineProperty(HTMLElement.prototype, 'innerText', originalInnerText)
  } else {
    delete HTMLElement.prototype.innerText
  }
})

const Wrapper = ({ initialValue, limit }) => {
  const [value, setValue] = useState(initialValue)
  return <CustomTextarea inputId="message" value={value} onChange={setValue} limit={limit} />
}

const renderTextarea = (initialValue, limit) => {
  const { container } = render(<Wrapper initialValue={initialValue} limit={limit} />)
  const textarea = container.querySelector('#message')
  const range = document.createRange()
  range.selectNodeContents(textarea)
  range.collapse(false)
  window.getSelection().removeAllRanges()
  window.getSelection().addRange(range)
  return textarea
}

const paste = (textarea, text) => fireEvent.paste(textarea, { clipboardData: { getData: () => text } })

const pressEnter = (textarea) => fireEvent.keyPress(textarea, { key: 'Enter', code: 'Enter', keyCode: 13, charCode: 13 })

describe('<CustomTextarea />', () => {
  describe('paste', () => {
    it('inserts the text with line breaks and updates the counter', () => {
      const textarea = renderTextarea('', 400)

      paste(textarea, 'Rad ett\r\nRad två')

      expect(textarea.innerHTML).toBe('Rad ett<br>Rad två')
      expect(screen.getByText('Tecken kvar: 385')).toBeInTheDocument()
    })

    it('shortens the pasted text to the limit and keeps an existing link', () => {
      const textarea = renderTextarea('Hej <a href="https://example.com">länk</a>', 12)

      paste(textarea, ' abcdefg')

      expect(textarea.innerHTML).toBe('Hej <a href="https://example.com">länk</a> abc')
      expect(screen.getByText('Tecken kvar: 0')).toBeInTheDocument()
    })

    it('inserts nothing when the limit is reached', () => {
      const textarea = renderTextarea('abcd', 4)

      paste(textarea, 'x')

      expect(textarea.innerHTML).toBe('abcd')
    })
  })

  describe('enter', () => {
    it('inserts a line break below the limit', () => {
      const textarea = renderTextarea('ab', 4)

      pressEnter(textarea)

      expect(textarea.innerHTML).toContain('<br>')
    })

    it('does not insert a line break when the limit is reached', () => {
      const textarea = renderTextarea('abcd', 4)

      pressEnter(textarea)

      expect(textarea.innerHTML).toBe('abcd')
    })
  })

  describe('withProtocol', () => {
    it('adds http:// to an address without protocol', () => {
      expect(withProtocol('example.com')).toBe('http://example.com')
    })

    it('adds http:// to a javascript: address so it is not run as script', () => {
      expect(withProtocol('javascript:alert(1)')).toBe('http://javascript:alert(1)')
    })

    it.each([
      'http://example.com',
      'https://example.com',
      'HTTPS://example.com',
      'mailto:support@example.com',
      'MAILTO:support@example.com',
    ])('keeps %s', (href) => {
      expect(withProtocol(href)).toBe(href)
    })
  })
})
