// @vitest-environment jsdom
import {fireEvent,render,screen} from "@testing-library/react";
import {it,expect,vi} from "vitest";
import LearnerMigrationPreflight from "./LearnerMigrationPreflight";
it("previews unfamiliar headers privately and invalidates a changed mapping",async()=>{
 const {container}=render(<LearnerMigrationPreflight/>);
 const input=container.querySelector('input[type=file]') as HTMLInputElement;
 const text=vi.fn().mockResolvedValue("Local code;Display;Group;Private\n007;Sample Learner;CE2;unrelated");
 fireEvent.change(input,{target:{files:[{size:70,text}]}});
 const columns=await screen.findAllByRole("combobox");
 columns.forEach((node,i)=>fireEvent.change(node,{target:{value:String(i)}}));
 fireEvent.click(screen.getByText(/Preview mapping/));
 expect(screen.getByText("Sample Learner")).toBeTruthy();
 expect(screen.getByText("007")).toBeTruthy();
 expect(screen.queryByText("unrelated")).toBeNull();
 fireEvent.change(columns[1],{target:{value:"0"}});
 expect(screen.queryByText("Sample Learner")).toBeNull();
 fireEvent.click(screen.getByText(/Preview mapping/));
 expect(screen.getByRole("alert").textContent).toContain("distinct");
});
