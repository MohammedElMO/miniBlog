
interface  ChipProps {
    text:string
}

export default function  Chipe({text}:ChipProps) {

    return (
        <div className="bg-gray-300 rounded-2xl p-2 outline-0">
            {text}
        </div>
    )

}