/**
 * Tests de BaseTabs (tâche M5) : « Navigation par onglets » et « Onglets au défilement ».
 * jsdom ne sait pas défiler : scrollIntoView est remplacé par un espion.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import BaseTabs from '@/components/ui/BaseTabs.vue'

const tabs = [
  { id: 'apercu', label: 'Aperçu' },
  { id: 'distribution', label: 'Distribution' },
  { id: 'recommandations', label: 'Recommandations' },
]

let scrolled

beforeEach(() => {
  // les sections visées par les onglets
  document.body.innerHTML = tabs.map((t) => `<section id="${t.id}"></section>`).join('')
  scrolled = vi.fn()
  Element.prototype.scrollIntoView = scrolled
})

afterEach(() => {
  document.body.innerHTML = ''
})

function mountTabs() {
  return mount(BaseTabs, { props: { tabs }, attachTo: document.body })
}

describe('Navigation par onglets', () => {
  it('affiche un lien #id par onglet', () => {
    const links = mountTabs().findAll('a')
    expect(links.map((l) => l.text())).toEqual(['Aperçu', 'Distribution', 'Recommandations'])
    expect(links.map((l) => l.attributes('href'))).toEqual([
      '#apercu',
      '#distribution',
      '#recommandations',
    ])
  })

  it('fait défiler en douceur jusqu\'à la section cliquée', async () => {
    const wrapper = mountTabs()
    await wrapper.findAll('a')[1].trigger('click')
    expect(scrolled).toHaveBeenCalledWith({ behavior: 'smooth' })
    expect(scrolled.mock.contexts[0].id).toBe('distribution')
  })
})

describe('Onglets au défilement', () => {
  it('marque seulement l\'onglet cliqué comme actif', async () => {
    const wrapper = mountTabs()
    const links = wrapper.findAll('a')
    expect(links[0].attributes('aria-current')).toBe('true') // le premier au départ

    await links[2].trigger('click')
    expect(links[2].classes()).toContain('tab--active')
    expect(links[2].attributes('aria-current')).toBe('true')
    expect(links[0].classes()).not.toContain('tab--active')
    expect(links[0].attributes('aria-current')).toBeUndefined()
  })

  it('ne casse pas si la section n\'existe pas', async () => {
    document.body.innerHTML = ''
    const wrapper = mountTabs()
    await wrapper.findAll('a')[1].trigger('click')
    expect(scrolled).not.toHaveBeenCalled()
  })
})
