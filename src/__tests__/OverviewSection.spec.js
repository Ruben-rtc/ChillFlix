/**
 * Tests de la section Aperçu (tâche M6) : infos détaillées et bande-annonce.
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import OverviewSection from '@/components/detail/OverviewSection.vue'
import TrailerPlayer from '@/components/detail/TrailerPlayer.vue'

const dune = {
  title: 'Dune',
  runtime: 155,
  genres: ['Science-Fiction', 'Aventure'],
  rating: 7.8,
  voteCount: 12000,
  releaseDate: '2021-09-15',
}

describe('Aperçu', () => {
  it('affiche date complète, durée, genres, note et votes', () => {
    const text = mount(OverviewSection, { props: { movie: dune } }).text()
    expect(text).toContain('15 septembre 2021')
    expect(text).toContain('2 h 35 min')
    expect(text).toContain('Science-Fiction, Aventure')
    expect(text).toContain('7.8')
    expect(text).toMatch(/12\s?000 votes/) // l'espace des milliers dépend de l'environnement
  })

  it('indique les infos manquantes au lieu de rien afficher', () => {
    const movie = { ...dune, runtime: null, genres: [], releaseDate: '', voteCount: 0 }
    const text = mount(OverviewSection, { props: { movie } }).text()
    expect(text).toContain('Non renseignée')
    expect(text).toContain('Non renseignés')
    expect(text).toContain('Pas encore de note')
  })

  it('écrit les durées sous une heure en minutes seulement', () => {
    const movie = { ...dune, runtime: 45 }
    expect(mount(OverviewSection, { props: { movie } }).text()).toContain('45 min')
  })
})

describe('Bande-annonce', () => {
  it('intègre le lecteur YouTube en mode sans cookie', () => {
    const iframe = mount(TrailerPlayer, { props: { trailerKey: 'n9xhJrPXop4' } }).find('iframe')
    expect(iframe.attributes('src')).toBe('https://www.youtube-nocookie.com/embed/n9xhJrPXop4')
    expect(iframe.attributes('title')).toBe('Bande-annonce')
    expect(iframe.attributes('allowfullscreen')).toBeDefined()
  })

  it("affiche un message quand il n'y a pas de bande-annonce", () => {
    const wrapper = mount(TrailerPlayer, { props: { trailerKey: null } })
    expect(wrapper.find('iframe').exists()).toBe(false)
    expect(wrapper.text()).toBe('Pas de bande-annonce disponible')
  })
})
