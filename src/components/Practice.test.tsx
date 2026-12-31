// @vitest-environment jsdom
import {render,fireEvent,screen} from "@testing-library/react";
import {expect,it,vi} from "vitest";
import Practice from "./Practice";
it("saves only the displayed French variation on the assigned objective",()=>{
 const save=vi.fn().mockResolvedValue(undefined);
 render(<Practice outcome={{id:"objective",code:"M1",titleEn:"Groups",titleFr:"Groupes",academicYearId:"year",classId:"class",subjectId:"math",source:"school",status:"active"}} save={save} items={[]} disabled={false}/>);
 fireEvent.click(screen.getByText(/Question Box/));
 fireEvent.change(screen.getByLabelText("Language / Langue"),{target:{value:"1"}});
 fireEvent.click(screen.getByRole("checkbox"));
 fireEvent.click(screen.getByText("Version suivante"));
 fireEvent.click(screen.getByText(/Enregistrer le brouillon/));
 expect(save).not.toHaveBeenCalled();
 fireEvent.click(screen.getByRole("checkbox"));
 expect(save).not.toHaveBeenCalled();
 fireEvent.click(screen.getByText(/Enregistrer le brouillon/));
 expect(save).toHaveBeenCalledWith(expect.objectContaining({language:"fr",outcomeId:"objective",questionText:expect.stringContaining("3 pots de 2"),answerKey:"6",markingGuide:expect.stringContaining("3 × 2 = 6")}));
});
