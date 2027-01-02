// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {cleanup,render,screen,waitFor} from "@testing-library/react";
import {afterEach,expect,it,vi} from "vitest";
import LearnerDirectoryWorkspace from "./LearnerDirectoryWorkspace";
import type {SchoolBrand} from "../domain/types";

const api=vi.hoisted(()=>({load:vi.fn()}));
vi.mock("../lib/learnerDirectory",()=>({loadLearnerDirectoryPage:api.load}));
vi.mock("./LearnersWorkspace",()=>({default:()=>null}));
afterEach(()=>{cleanup();vi.resetAllMocks();});

it("opens the requested learner and ignores older responses",async()=>{
 let resolveOld:(value:unknown)=>void=()=>{};
 api.load.mockReturnValueOnce(new Promise(resolve=>{resolveOld=resolve;}))
   .mockResolvedValueOnce({rows:[],total:1,page:0});
 const props={brand:{} as SchoolBrand,role:"teacher" as const};
 const {rerender}=render(<LearnerDirectoryWorkspace {...props}/>);
 rerender(<LearnerDirectoryWorkspace {...props} initialQuery="GBC-123"/>);
 await waitFor(()=>expect(screen.getByText("1 matching learner")).toBeInTheDocument());
 resolveOld({rows:[],total:99,page:0});
 expect(screen.getByDisplayValue("GBC-123")).toBeInTheDocument();
 await waitFor(()=>expect(screen.queryByText("99 learners in this school")).not.toBeInTheDocument());
 expect(api.load).toHaveBeenLastCalledWith({page:0,pageSize:50,query:"GBC-123"});
});
