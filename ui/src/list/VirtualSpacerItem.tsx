/** Holds the height of the items a virtualized list leaves out of the DOM; borderless, since the measured items already carry their dividers. */
export function VirtualSpacerItem({ height }: { height: number }) {
  if (height <= 0) {
    return null;
  }

  return <li aria-hidden="true" className="border-0" style={{ height }} />;
}
