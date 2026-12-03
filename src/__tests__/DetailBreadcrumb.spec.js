/**
 * Tests de DetailBreadcrumb (tâche M4) : « Fil d'Ariane » et « Retour aux résultats ».
 * Le router est remplacé par un faux : on vérifie seulement quelles méthodes sont appelées.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import DetailBreadcrumb from '@/components/detail/DetailBreadcrumb.vue'
import { useSearchStore } from '@/stores/search'

function mountBreadcrumb() {
  const router = { back: vi.fn(), push: vi.fn() }
  const wrapper = mount(DetailBreadcrumb, {
    props: { title: 'Dune' },
    global: {
      plugins: [createPinia()],
      stubs: { RouterLink: RouterLinkStub },
      mocks: { $router: router },
    },
  })
  return { wrapper, router }
}

beforeEach(() => {
  setActivePinia(createPinia())
  window.history.replaceState(null, '', '/')
})

describe("Fil d'Ariane", () => {
  it('affiche Accueil, Résultats et le titre non cliquable', () => {
    const { wrapper } = mountBreadcrumb()
    const links = wrapper.findAllComponents(RouterLinkStub)
    expect(links.map((l) => l.text())).toEqual(['Accueil', 'Résultats'])
    expect(links[0].props('to')).toBe('/')

    const current = wrapper.find('[aria-current="page"]')
    expect(current.text()).toBe('Dune')
    expect(current.element.tagName).not.toBe('A')
  })

  it('« Résultats » mène à /recherche tant qu\'aucune recherche n\'a eu lieu', () => {
    const { wrapper } = mountBreadcrumb()
    expect(wrapper.findAllComponents(RouterLinkStub)[1].props('to')).toBe('/recherche')
  })

  it('« Résultats » ramène à la dernière recherche avec ses filtres', async () => {
    const { wrapper } = mountBreadcrumb()
    useSearchStore().lastSearchUrl = '/recherche?q=dune&genre=878&annee=2021'
    await wrapper.vm.$nextTick()
    expect(wrapper.findAllComponents(RouterLinkStub)[1].props('to')).toBe(
      '/recherche?q=dune&genre=878&annee=2021',
    )
  })
})

describe('Retour aux résultats', () => {
  it("revient en arrière si on vient du site", async () => {
    window.history.replaceState({ back: '/recherche?q=dune' }, '', '/film/438631')
    const { wrapper, router } = mountBreadcrumb()
    await wrapper.find('button.back').trigger('click')
    expect(router.back).toHaveBeenCalledOnce()
    expect(router.push).not.toHaveBeenCalled()
  })

  it("va à l'accueil si la fiche est la première page ouverte", async () => {
    window.history.replaceState({ back: null }, '', '/film/438631')
    const { wrapper, router } = mountBreadcrumb()
    await wrapper.find('button.back').trigger('click')
    expect(router.push).toHaveBeenCalledWith('/')
    expect(router.back).not.toHaveBeenCalled()
  })
})
