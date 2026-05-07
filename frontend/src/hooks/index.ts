import {useEffect, useState} from "react";
import api from "../api.ts";
export type Tag = {
    name:String,
    id:number
} | null


const useTags = () => {
    const [tags, setTags] = useState([] as Tag[])
    const [isLoadingTags, setIsLoadingTags] = useState(true)
    useEffect(() => {

        const fetchTags = async () => {

            const tags = await api.get("/tags")
            setTags(tags.data)
            setIsLoadingTags(false)
        }
        fetchTags()
    }, []);
    return {
        tags,
        setTags,
        isLoadingTags
    }
}
export {useTags}