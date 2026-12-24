import * as migration_initial from './20261224_142031_initial'
import * as migration_search_and_rls from './20261224_235959_search_and_rls'
import * as migration_menu_dropdowns from './20261225_080000_menu_dropdowns'

export const migrations = [
  { up: migration_initial.up, down: migration_initial.down, name: '20261224_142031_initial' },
  { up: migration_search_and_rls.up, down: migration_search_and_rls.down, name: '20261224_235959_search_and_rls' },
  { up: migration_menu_dropdowns.up, down: migration_menu_dropdowns.down, name: '20261225_080000_menu_dropdowns' },
]
