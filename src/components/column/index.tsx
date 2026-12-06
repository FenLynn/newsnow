import type { FixedColumnID } from "@shared/types"
import { useTitle } from "react-use"
import { NavBar } from "../navbar"
import { Dnd } from "./dnd"
import { currentColumnIDAtom, focusSourcesAtom } from "~/atoms"
import { newsEmbed } from "~/utils/embed"

export function Column({ id }: { id: FixedColumnID }) {
  const [currentColumnID, setCurrentColumnID] = useAtom(currentColumnIDAtom)
  const focusSources = useAtomValue(focusSourcesAtom)
  const { toggle } = useSearchBar()
  useEffect(() => {
    setCurrentColumnID(id)
  }, [id, setCurrentColumnID])

  useTitle(`NewsNow | ${metadata[id].name}`)

  return (
    <>
      <div className={$(newsEmbed.embedded && "hidden!", "flex justify-center md:hidden mb-6")}>
        <NavBar />
      </div>
      {id === currentColumnID && (id === "focus" && !focusSources.length
        ? (
            <div className="news-empty flex-col px-4 text-center" role="status">
              <p>还没有关注的新闻源</p>
              <button type="button" onClick={() => toggle(true)}>选择新闻源</button>
            </div>
          )
        : <Dnd />)}
    </>
  )
}
