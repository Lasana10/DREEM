// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import {fireEvent,render,screen,cleanup} from "@testing-library/react";
import {afterEach,it,expect,vi} from "vitest";
import WorkingCopy from "./WorkingCopy";
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
it("copies the current draft only after a deliberate action",async()=>{
 const writeText=vi.fn().mockResolvedValue(undefined);
 vi.stubGlobal("navigator",{clipboard:{writeText}});
 const {rerender}=render(<WorkingCopy title="Meeting" body="Friday" />);
 rerender(<WorkingCopy title="Meeting" body="Monday" />);
 expect(writeText).not.toHaveBeenCalled();
 fireEvent.click(screen.getByText("Copy text"));
 expect(await screen.findByRole("status")).toHaveTextContent(/Copied/);
 expect(writeText).toHaveBeenCalledWith("Meeting\n\nMonday");
});
it("offers manual copy on blocked clipboard",async()=>{
 vi.stubGlobal("navigator",{});
 render(<WorkingCopy title="A" body="B"/>);
 fireEvent.click(screen.getByText("Copy text"));
 expect(await screen.findByRole("status")).toHaveTextContent(/manually/);
 expect((screen.getByLabelText("Manual copy") as HTMLTextAreaElement).value).toBe("A\n\nB");
});
