import { lazy, type ComponentType, type LazyExoticComponent } from "react"

export function lazyPage<K extends string, P = object>(
  factory: () => Promise<{ [Key in K]: ComponentType<P> }>,
  exportName: K
): LazyExoticComponent<ComponentType<P>> {
  return lazy(() => factory().then((mod) => ({ default: mod[exportName] })))
}
