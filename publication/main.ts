import '../src/common-styles.css'
import './style.css'

import { Marked } from '@ts-stack/markdown'
import introAsString from './chapters/0-intro.md?raw'
import chOneAsString from './chapters/1-chapter.md?raw'
import chTwoAsString from './chapters/2-chapter.md?raw'
import outroAsString from './chapters/3-outro.md?raw'
import annexAsString from './chapters/4-annex.md?raw'

import x_w from '../src/content/assets/x.svg'
import x_b from '../src/content/assets/x-b.svg'
import moon from '../src/content/assets/moon.svg'
import sun from '../src/content/assets/sun.svg'

interface Chapter {
  id: string
  title: string
  subtitles?: Chapter[]
}

const chapterStrings = [introAsString, chOneAsString, chTwoAsString, outroAsString, annexAsString]

const bookContainer = document.getElementById('book-container')

let root = document.querySelector(':root') as HTMLElement
let lightTheme = false
let scrollPercentage = 0

const setTheme = () => {
  let background = lightTheme ? '#eee' : '#0f0f0f'
  let color = lightTheme ? '#111' : '#ccc'
  let pinki = lightTheme ? '#a43f97' : '#9a4f90'
  let blurgray = lightTheme ? 70 : 30

  root.style.setProperty('--bg-color', background)
  root.style.setProperty('--text-color', color)
  root.style.setProperty('--pinki', pinki)
  root.style.setProperty('--blur-bg', `hsla(0, 0%, ${blurgray}%, 0.4)`)
  
  // FOR THIS ELEMENT HEIGHTS SHOULD GET RECALCULATED!
  // let fontWeight = lightTheme ? '400' : '300'
  // document.body.style.fontWeight = fontWeight
}

setTheme()

const toggleTheme = () => {
  lightTheme = !lightTheme
  setTheme()
  themeIcon.src = lightTheme ? moon : sun
  closeIcon.src = lightTheme ? x_b : x_w
}

const NARROW_BREAKPOINT = 1250
const isNarrowScreen = () => window.innerWidth < NARROW_BREAKPOINT

let narrowScreen = isNarrowScreen()

interface ActiveNote {
  anchor: HTMLAnchorElement  // the <sup><a> that opened the note
  paragraph: HTMLElement     // the note paragraph itself
  chapter: HTMLElement       // the chapter the note belongs to (its "home")
}
let activeNote: ActiveNote | null = null

const allChapterTitles: Chapter[] = []

// note hash (e.g. '#b12') -> note paragraph, filled while building the chapters
const notesByHash = new Map<string, HTMLElement>()


// Position is measured at the moment the note is shown (not on page load),
// in page coordinates (+ scrollY), so a restored scroll position on reload /
// back-forward navigation or later layout shifts can't misplace the note.
const getNoteTop = (anchor: HTMLElement) => {
  return `${Math.round(anchor.getBoundingClientRect().top + window.scrollY) + 4}px`
}

const setNoteStyle = (p: HTMLElement, anchor: HTMLElement) => {
  p.style.position = narrowScreen ? 'relative' : 'absolute'
  p.style.top = narrowScreen ? 'calc(var(--padding-xl) * 2.7)' : getNoteTop(anchor)
  p.style.left = narrowScreen ? '0' : '950px'
  p.style.width = narrowScreen ? '100%' : 'calc(100vw - 1050px)'
  p.style.height = narrowScreen ? 'calc(100% - var(--padding-xl) * 4)' : 'auto'
}

const modifyTitle = (txt: string) => {
  let modifiedTitle = txt.replace('and', '<br> and <br>')
  modifiedTitle = modifiedTitle.replace('❯' , '<span> ❯❯ </span> <br>')
  return modifiedTitle
}

const setTitles = (chapTitles: Chapter) => {
  allChapterTitles.push(chapTitles)  
}

const calculateScrollPercentage = () => {
  let scrollTop = window.scrollY - (window.innerHeight * 1.5)
  let documentHeight = document.documentElement.scrollHeight - (window.innerHeight * 2.5)
  scrollPercentage = (scrollTop / documentHeight) * 100
  scrollPercentage = Math.max(0, Math.min(100, scrollPercentage))
  percentageValue.innerText = `${scrollPercentage.toFixed(0)}%`
  
  if (scrollTop > -200) {
    readingBar.classList.add('show')
  } else {
    readingBar.classList.remove('show')
  }
}

// --- COVER ELEMENTS ---
const title = document.createElement('h1')
title.innerHTML = 'ENDLESS TWIST'

const subtitle = document.createElement('h2')
subtitle.innerHTML = 'A critical autoethnographic approach to the current state of urban development'

const author = document.createElement('h3')
author.innerHTML = 'FARZAD GOLGHASEMI'

const bookCover = document.createElement('div')
bookCover.className = 'book-cover'
bookCover.appendChild(title)
bookCover.appendChild(subtitle)
bookCover.appendChild(author)

bookContainer!.appendChild(bookCover)
// --- end COVER ELEMENTS ---

// --- READING BAR ---
const readingBar = document.createElement('div')
readingBar.className = 'reading-bar'

const percentageValue = document.createElement('span')
percentageValue.className = 'percentage-value'
readingBar.appendChild(percentageValue)

const themeButton = document.createElement('button')
themeButton.className = 'theme-button'
const themeIcon = document.createElement('img')
themeIcon.src = sun
themeButton.appendChild(themeIcon)
themeButton.addEventListener('click', toggleTheme)
readingBar.appendChild(themeButton)

bookContainer!.appendChild(readingBar)

window.addEventListener('scroll', calculateScrollPercentage)
// --- end READING BAR ---

// --- CREATE MOBILE NOTE ---
const noteContainer = document.createElement('div')
noteContainer.className = 'note-container'
noteContainer.style.display = 'none'

const noteClose = document.createElement('button')
noteClose.className = 'note-close'
const closeIcon = document.createElement('img')
closeIcon.src = x_w
noteClose.appendChild(closeIcon)

noteContainer.appendChild(noteClose)

bookContainer!.appendChild(noteContainer)
// --- end CREATE MOBILE NOTE ---



chapterStrings.forEach((chapterString, i) => {

  const chapterContainer = document.createElement('section')
  chapterContainer.className = 'chapter'
  chapterContainer.innerHTML = Marked.parse(chapterString)

  chapterContainer.querySelectorAll(':scope > p').forEach((paragraph) => paragraph.className = 'para')

  const annexContainer = i === chapterStrings.length - 1 ? chapterContainer : null
  if (annexContainer) annexContainer.id = 'annex'

  annexContainer?.querySelectorAll(':scope > p').forEach((paragraph) => paragraph.className = 'annex-para')

  // --- IMAGES ---
  // wide images span both grid columns checked per image once it has loaded
  const markLongImage = (img: HTMLImageElement) => {
    let aspectRatio = img.naturalWidth / img.naturalHeight
    if (aspectRatio > 2) img.parentElement!.classList.add('long-img')
  }
  chapterContainer.querySelectorAll('img').forEach((img) => {
    if (img.complete && img.naturalWidth) markLongImage(img)
    else img.addEventListener('load', () => markLongImage(img), { once: true })
  })
  // --- end IMAGES ---

  // --- NOTES ---
  // turn each '#### b12' header + following paragraph into a hidden note paragraph
  chapterContainer.querySelectorAll('sup > a[href^="#"]').forEach((node) => {
    let hash = (node as HTMLAnchorElement).hash
    let noteHeader = chapterContainer.querySelector(hash) as HTMLHeadingElement | null
    if (!noteHeader) return

    let paragraph = noteHeader.nextElementSibling as HTMLElement
    paragraph.id = hash.slice(1)
    paragraph.className = 'note-para'
    paragraph.setAttribute('data-num', noteHeader.innerHTML.slice(1))
    paragraph.style.display = 'none'
    paragraph.querySelectorAll('a').forEach((link) => link.setAttribute('target', '_blank'))

    noteHeader.remove()
    notesByHash.set(hash, paragraph)
  })
  // --- end NOTES ---

  // --- CHAPTER TITLING ---
  const chapterTitle = chapterContainer.querySelector('h1') as HTMLHeadingElement
  chapterTitle.className = 'chapter-title'
  // used by the table of contents observer to find which chapter is in view
  chapterContainer.dataset.titleId = chapterTitle.id
  let rawTitle = chapterTitle.innerHTML  
  chapterTitle.innerHTML = modifyTitle(chapterTitle.innerHTML)
  
  const chapterType = document.createElement('div')
  chapterType.className = 'chapter-type'
  if (i === 0) chapterType.innerHTML = 'intro <span> ❯❯ </span>'
  if (i === chapterStrings.length - 2) chapterType.innerHTML = 'outro <span> ❯❯ </span>'
  chapterContainer.insertBefore(chapterType, chapterTitle)

  const annexTitle = chapterContainer.querySelector('#annex') as HTMLHeadingElement
  if (annexTitle) {
    annexTitle.className = 'chapter-type'
    annexTitle.style.paddingTop = 'var(--padding)'
  }
  // --- end CHAPTER TITLING ---


  const chapterSubtitles = chapterContainer.querySelectorAll('h2')

  const subtitles = Array.from(chapterSubtitles).map((subtitle) => {
    return {
      id: subtitle.id,
      title: subtitle.innerHTML
    }
  })

  let chapterTitles = {
    id: chapterTitle.id,
    title: rawTitle,
    subtitles: subtitles
  }
  
  setTitles(chapterTitles)


  bookContainer!.appendChild(chapterContainer)

})


// ------ NOTES (registered once for all chapters) ------

// put the active note where it belongs for the current screen width
const placeNote = () => {
  if (!activeNote) return
  let { anchor, paragraph, chapter } = activeNote

  if (narrowScreen) {
    noteContainer.appendChild(paragraph)
    noteContainer.style.display = 'flex'
    document.body.classList.add('stop-scroll')
  } else {
    chapter.appendChild(paragraph)
    noteContainer.style.display = 'none'
    document.body.classList.remove('stop-scroll')
  }
  // style last: measuring after the DOM/scroll-lock changes keeps the position exact
  setNoteStyle(paragraph, anchor)
  paragraph.style.display = 'block'
}

const closeNote = () => {
  if (activeNote) {
    let { paragraph, chapter } = activeNote
    paragraph.style.display = 'none'
    chapter.appendChild(paragraph)
    activeNote = null
  }
  noteContainer.style.display = 'none'
  document.body.classList.remove('stop-scroll')
}

const toggleNote = (event: MouseEvent) => {
  let anchor = (event.target as HTMLElement).closest('sup > a') as HTMLAnchorElement | null
  if (!anchor) return
  event.preventDefault()

  let paragraph = notesByHash.get(anchor.hash)
  if (!paragraph) return

  let wasOpen = activeNote?.paragraph === paragraph
  closeNote()
  if (wasOpen) return

  activeNote = { anchor, paragraph, chapter: anchor.closest('.chapter') as HTMLElement }
  placeNote()
}

const handleResize = () => {
  narrowScreen = isNarrowScreen()
  placeNote()
}

bookContainer!.addEventListener('click', toggleNote)
noteClose.addEventListener('click', closeNote)
window.addEventListener('resize', handleResize)


// ------ TABLE OF CONTENTS ------

const menuContainer = document.createElement('div')
menuContainer.className = 'menu-container'

const menuBody = document.createElement('div')
menuBody.className = 'menu-body'

const contentList = document.createElement('ul')
contentList.className = 'content-list'

allChapterTitles.forEach((chapter) => {
  const chapterItem = document.createElement('li')
  chapterItem.className = 'content-item'
  chapterItem.dataset.target = chapter.id
  const chapterLink = document.createElement('a')
  chapterLink.href = `#${chapter.id}`
  chapterLink.innerHTML = chapter.title
  chapterItem.appendChild(chapterLink)

  if (chapter.subtitles) {
    const subList = document.createElement('ul')
    chapter.subtitles.forEach((subtitle) => {
      const subItem = document.createElement('li')
      subItem.className = 'subcontent-item'
      subItem.dataset.target = subtitle.id
      const subLink = document.createElement('a')
      subLink.href = `#${subtitle.id}`
      subLink.innerHTML = subtitle.title
      subItem.appendChild(subLink)
      subList.appendChild(subItem)
    })
    chapterItem.appendChild(subList)
  }

  contentList.appendChild(chapterItem)
})

menuBody.appendChild(contentList)


const imprint = document.createElement('div')
imprint.className = 'imprint'
let impTitle = '<p> Endless Twist: <i>A critical autoethnographic approach to the current state of urban development.</i> </p>'
let impAuthor = '<p> Farzad Golghasemi </p> <br>'
let impDesc = '<p> A thesis submitted in partial fulfillment of the requirements for the degree of Master of Arts in Digital Media (M.A.) at the University of the Arts Bremen. </p> <br>'
let impLink = '<p> <a href="/"> www.endlesstwist.xyz </a> </p>'
let impCopy = '<p> © 2023 Farzad Golghasemi </p>'
imprint.innerHTML = impTitle + impAuthor + impDesc + impLink + impCopy

menuBody.appendChild(imprint)


const menuToggle = document.createElement('button')
menuToggle.className = 'menu-toggle'
menuToggle.innerHTML = '<span> about <i> ＋ </i> contents </span>'

menuToggle.addEventListener('click', () => {
  menuContainer.classList.toggle('show')
  if (narrowScreen) document.body.classList.toggle('stop-scroll')
})

document.addEventListener('click', (event) => {
  let target = event.target as HTMLElement
  if (menuContainer.classList.contains('show') && target !== menuToggle && target !== menuBody) {
    menuContainer.classList.remove('show')
    document.body.classList.remove('stop-scroll')
  }
})

menuContainer.appendChild(menuToggle)
menuContainer.appendChild(menuBody)

bookContainer!.appendChild(menuContainer)


// ------ INTERSECTION API ------

const options = {
  // root: null,
  rootMargin: '0px',
  threshold: 0.005
}

const handleIntersection = (entries: IntersectionObserverEntry[]) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      let chapter = entry.target as HTMLElement
      tableItems.forEach((item) => {
        item.classList.toggle('active', item.dataset.target === chapter.dataset.titleId)
      })
    }
  })
}


const tableItems = document.querySelectorAll('.content-item') as NodeListOf<HTMLElement>
const chapterSections = Array.from(document.querySelectorAll('.chapter')) as HTMLElement[]

const chapterObserver = new IntersectionObserver(handleIntersection, options)

chapterSections.forEach((section) => chapterObserver.observe(section))
