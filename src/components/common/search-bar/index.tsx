import { Command } from "cmdk"
import { useMount } from "react-use"
import type { SourceID } from "@shared/types"
import { useMemo, useRef, useState } from "react"
import pinyin from "@shared/pinyin.json"
import { OverlayScrollbar } from "../overlay-scrollbar"
import { CardWrapper } from "~/components/column/card"
import { focusSourcesAtom } from "~/atoms"
import { newsEmbed } from "~/utils/embed"

import "./cmdk.css"

interface SourceItemProps {
  id: SourceID
  name: string
  title?: string
  column: string
  pinyin: string
}

function groupByColumn(items: SourceItemProps[]) {
  return items.reduce((acc, item) => {
    const k = acc.find(i => i.column === item.column)
    if (k) k.sources = [...k.sources, item]
    else acc.push({ column: item.column, sources: [item] })
    return acc
  }, [] as {
    column: string
    sources: SourceItemProps[]
  }[]).sort((m, n) => {
    if (m.column === "科技") return -1
    if (n.column === "科技") return 1

    if (m.column === "未分类") return 1
    if (n.column === "未分类") return -1

    return m.column < n.column ? -1 : 1
  })
}

export function SearchBar() {
  const { opened, toggle } = useSearchBar()
  const focusedSources = useAtomValue(focusSourcesAtom)
  const sourceItems = useMemo(
    () =>
      groupByColumn(typeSafeObjectEntries(sources)
        .filter(([_, source]) => !source.redirect)
        .map(([k, source]) => ({
          id: k,
          title: source.title,
          column: source.column ? columns[source.column].zh : "未分类",
          name: source.name,
          pinyin: pinyin?.[k as keyof typeof pinyin] ?? "",
        })))
    , [],
  )
  const inputRef = useRef<HTMLInputElement | null>(null)

  const [value, setValue] = useState<SourceID>("github-trending-today")

  useMount(() => {
    inputRef?.current?.focus()
    const keydown = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        toggle()
      }
    }
    document.addEventListener("keydown", keydown)
    return () => {
      document.removeEventListener("keydown", keydown)
    }
  })

  return (
    <Command.Dialog
      open={opened}
      onOpenChange={toggle}
      label="选择新闻源"
      contentClassName={newsEmbed.embedded ? "news-source-picker" : undefined}
      overlayClassName={newsEmbed.embedded ? "news-source-overlay" : undefined}
      value={newsEmbed.embedded ? undefined : value}
      onValueChange={(v) => {
        if (!newsEmbed.embedded && v in sources) {
          setValue(v as SourceID)
        }
      }}
    >
      {newsEmbed.embedded
        ? (
            <div className="news-source-toolbar">
              <span className="i-ph-magnifying-glass" aria-hidden="true" />
              <Command.Input ref={inputRef} autoFocus aria-label="搜索新闻源" placeholder="搜索新闻源 / 拼音" />
              <span className="news-source-count" aria-live="polite">已关注 {focusedSources.length}</span>
              <button type="button" aria-label="关闭新闻源选择" onClick={() => toggle(false)}><span className="i-ph-x" aria-hidden="true" /></button>
            </div>
          )
        : <Command.Input ref={inputRef} autoFocus placeholder="搜索你想要的" />}
      <div className={newsEmbed.embedded ? "news-source-body" : "md:flex pt-2"}>
        <OverlayScrollbar defer className={newsEmbed.embedded ? "news-source-scroll" : "overflow-y-auto md:min-w-275px"}>
          <Command.List label="新闻源">
            <Command.Empty>{newsEmbed.embedded ? "没有匹配的新闻源" : "没有找到，可以前往 Github 提 issue"}</Command.Empty>
            {
              sourceItems.map(({ column, sources }) => (
                <Command.Group heading={column} key={column}>
                  {
                    sources.map(item => <SourceItem item={item} key={item.id} />)
                  }
                </Command.Group>
              ),
              )
            }
          </Command.List>
        </OverlayScrollbar>
        {!newsEmbed.embedded && <div className="flex-1 pt-2 px-4 min-w-350px max-md:hidden">
          <CardWrapper id={value} />
        </div>}
      </div>
    </Command.Dialog>
  )
}

function SourceItem({ item }: {
  item: SourceItemProps
}) {
  const { isFocused, toggleFocus } = useFocusWith(item.id)
  return (
    <Command.Item
      keywords={[item.name, item.title ?? "", item.pinyin]}
      value={item.id}
      className={newsEmbed.embedded ? "news-source-option" : "flex justify-between items-center p-2"}
      aria-label={newsEmbed.embedded ? `${isFocused ? "取消关注" : "关注"}${item.name}${item.title ? ` ${item.title}` : ""}` : undefined}
      data-focused={isFocused}
      onSelect={toggleFocus}
    >
      <span className={newsEmbed.embedded ? "news-source-name" : "flex gap-2 items-center"}>
        <span
          className={$("w-4 h-4 rounded-md bg-cover")}
          style={{
            backgroundImage: `url(/icons/${item.id.split("-")[0]}.png)`,
          }}
        />
        <span className={newsEmbed.embedded ? "news-source-label" : undefined}>
          <span>{item.name}</span>
          {newsEmbed.embedded && item.title && <span className="news-source-subtitle">{item.title}</span>}
        </span>
        {!newsEmbed.embedded && <span className="text-xs text-neutral-400/80 self-end mb-3px">{item.title}</span>}
      </span>
      {newsEmbed.embedded
        ? <span className="news-source-follow" aria-hidden="true"><span className={isFocused ? "i-ph-star-fill" : "i-ph-star-duotone"} /><span>{isFocused ? "已关注" : "关注"}</span></span>
        : <span className={$(isFocused ? "i-ph-star-fill" : "i-ph-star-duotone", "bg-primary op-40")} />}
    </Command.Item>
  )
}
