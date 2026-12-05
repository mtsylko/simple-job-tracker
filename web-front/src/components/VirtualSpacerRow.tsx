/** Holds the height of the rows a virtualized table leaves out of the DOM. */
export function VirtualSpacerRow({
  height,
  colSpan
}: {
  height: number;
  colSpan: number;
}) {
  if (height <= 0) {
    return null;
  }

  return (
    <tr aria-hidden="true">
      <td colSpan={colSpan} className="p-0" style={{ height }} />
    </tr>
  );
}
