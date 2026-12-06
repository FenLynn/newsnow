import type { FixedColumnID } from "@shared/types"
import { useTitle } from "react-use"
import { NavBar } from "../navbar"
import { Dnd } from "./dnd"
import { currentColumnIDAtom } from "~/atoms"
import { newsEmbed } from "~/utils/embed"

export function Column({ id }: { id: FixedColumnID }) {
  const [currentColumnID, setCurrentColumnID] = useAtom(currentColumnIDAtom)
  useEffect(() => {
    setCurrentColumnID(id)
  }, [id, setCurrentColumnID])

  useTitle(`NewsNow | ${metadata[id].name}`)

  return (
    <>
      <div className={$(newsEmbed.embedded && "hidden!", "flex justify-center md:hidden mb-6")}>
        <NavBar />
      </div>
      {id === currentColumnID && <Dnd />}
    </>
  )
}
