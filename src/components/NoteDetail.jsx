import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { deleteNote, updateNote } from "../store/notesSlice";
import { useEffect } from "react";
import { fetchOpenAi } from "../api";
import { format } from "date-fns";


const NoteDetail = ()=>{
	const params = useParams();
	const note = useSelector((state)=>state.notes.find((note=>note.id === params.id)));
	const dispatch = useDispatch();
	const nav = useNavigate();

	 // note가 존재하지 않으면 페이지를 이동시키는 로직을 useEffect 안으로 옮김
  useEffect(() => {
    if (!note) {
      nav('/');
    }
  }, [note, nav]); // note와 nav가 변경될 때마다 이펙트를 재실행

  // note가 없으면 렌더링을 중단
  if (!note) {
    return null;
  }

	const handleChangeTitle = (e)=>{
		dispatch(updateNote({
			...note,
			title : e.target.value,
		}));
	};

	const handleChangeContent = (e)=>{
		dispatch(updateNote({
			...note,
			content : e.target.value,
		}));
	};

	const handleDelete = ()=>{
		dispatch(deleteNote(params.id));
		
		nav('/');
	}

	const handleSubmit = async()=>{
		const data = await fetchOpenAi(note.content); 
		dispatch(updateNote({
			...note,
			summary : data.choices[0].message.content,
		}))
	}

	

	return (
		<div className="bg-gray-900 p-6">
			<div className="flex justify-between items-center mb-4">
				<div>
					<time className="block text-gray-400 text-sm">{format(note.time, 'yyyy MM dd HH:mm')}</time>
					<input 
						type="text" 
						className="bg-transparent text-2xl font-bold focus-within:outline-blue-500"
						value={note.title}
						onChange={handleChangeTitle}
					/>
				</div>
				<div>
					<button onClick={handleDelete} className="bg-red-600 gover:bg-red-500 py-2 px-4 rounded">삭제</button>
				</div>
			</div>
			<section className="flex">
				<div className="flex-1 p-4 rounded mr-4 bg-gray-800">
					<h2 className="text-lg font-semibold mb-2">메모</h2>
					<textarea value={note.content} onChange = {handleChangeContent} className="bg-gray-700 w-full h-64 p-2 rounded resize-none focus:{ring-2 ring-blue-500} "></textarea>
					<button onClick={handleSubmit} className="mt-4 bg-blue-600 hover;bg-blue-500 py-2 px-4 rounded">요약</button>
				</div>
				<div className="flex-1 p-4 rounded bg-gray-800">
					<h3 className="text-lg font-semibold mb-2">요약 결과</h3>
					<div className="text-gray-300 h-64 bg-gray-700 p-2 rounded">
						{note.summary}
					</div>
				</div>
			</section>
		</div>
	);
};

export default NoteDetail;