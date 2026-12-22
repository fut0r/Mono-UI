// Source for the component guides, live examples, sandbox and downloadable projects.
import { actions, forms } from './examples-controls.js'
import { navigation, surfaces, overlays } from './examples-navigation.js'
import { feedback, data, professional } from './examples-data.js'

const groups = {
  Actions: actions,
  Forms: forms,
  Navigation: navigation,
  Surfaces: surfaces,
  Overlays: overlays,
  Feedback: feedback,
  'Data display': data,
  Professional: professional,
}

export const components = Object.entries(groups).flatMap(([category, entries]) =>
  entries.map(([slug, name, arName, description, arDescription, usage, html, details]) => ({
    slug,
    name,
    arName,
    category,
    description,
    arDescription,
    usage,
    html,
    status: 'stable',
    ...details,
  })),
)
