import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
export function CourseAbout({ courseId }) {
    const [course, setCourse] = useState(null);
    useEffect(() => {
        (async () => {
            const { data } = await supabase.from('courses').select('*').eq('id', courseId).single();
            if (data)
                setCourse(data);
        })();
    }, [courseId]);
    if (!course)
        return _jsx("div", { children: "Loading..." });
    return (_jsxs("div", { className: "space-y-4 max-w-3xl", children: [_jsx("h1", { className: "text-2xl font-semibold", children: course.title }), course.description && _jsx("p", { className: "text-neutral-700 leading-relaxed whitespace-pre-line", children: course.description }), _jsxs("div", { className: "text-sm text-neutral-500", children: ["Course code: ", course.code] })] }));
}
