const header = document.querySelector('.site-header')
const nav = document.getElementById('primary-nav')
const menuButton = document.querySelector('.menu-toggle')
const themeButton = document.querySelector('.theme-toggle')
const track = document.querySelector('.carousel-track')
const previous = document.querySelector('.carousel-prev')
const next = document.querySelector('.carousel-next')

function markScrolled() {
  header.classList.toggle('is-scrolled', window.scrollY > 4)
}

function setMenu(open) {
  nav.classList.toggle('is-open', open)
  menuButton.setAttribute('aria-expanded', String(open))
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
}

function showTheme(theme) {
  document.documentElement.dataset.theme = theme
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme')
}

function updateCarouselButtons() {
  previous.disabled = track.scrollLeft <= 1
  next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1
}

function scrollCarousel(direction) {
  track.scrollBy({ left: direction * track.clientWidth * 0.9 })
}

window.addEventListener('scroll', markScrolled, { passive: true })
markScrolled()

menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'))
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false)
})

showTheme(document.documentElement.dataset.theme)
themeButton.addEventListener('click', () => {
  const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'
  showTheme(theme)
  try {
    localStorage.setItem('bookora-theme', theme)
  } catch {
    // The choice is simply not remembered when storage is blocked.
  }
})

track.addEventListener('scroll', updateCarouselButtons, { passive: true })
window.addEventListener('resize', updateCarouselButtons)
previous.addEventListener('click', () => scrollCarousel(-1))
next.addEventListener('click', () => scrollCarousel(1))
document.querySelector('.carousel').addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') scrollCarousel(1)
  if (event.key === 'ArrowLeft') scrollCarousel(-1)
})
updateCarouselButtons()
